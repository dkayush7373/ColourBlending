import { createRng } from "../game/rng";
import { useSettings } from "../../store/game";
let audio: AudioContext | undefined,
  master: GainNode | undefined,
  buffer: AudioBuffer | undefined;
let swirl:
  | { filter: BiquadFilterNode; gain: GainNode; source: AudioBufferSourceNode }
  | undefined;
export function adjust() {
  const { muted, volume } = useSettings.getState().data;
  if (master) master.gain.value = muted ? 0 : volume;
}
export function activate() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.connect(audio.destination);
    adjust();
    buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const noise = buffer.getChannelData(0),
      rng = createRng("swirl");
    for (let i = 0; i < noise.length; i++) noise[i] = rng() * 2 - 1;
  }
  if (audio.state === "suspended") void audio.resume();
}
function tone(
  start: number,
  end: number,
  duration: number,
  gain: number,
  type: OscillatorType = "sine",
  delay = 0,
) {
  if (!audio || !master) return;
  const osc = audio.createOscillator(),
    amp = audio.createGain(),
    now = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + duration);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp).connect(master);
  osc.start(now);
  osc.stop(now + duration);
}
export function sound(event: "tap" | "drop" | "success" | "fail" | "blend") {
  if (event === "drop") {
    tone(420, 180, 0.18, 0.15);
    tone(620, 400, 0.09, 0.12, "triangle");
  }
  if (event === "success") {
    tone(523.25, 523.25, 0.12, 0.15);
    tone(659.25, 659.25, 0.12, 0.15, "sine", 0.12);
  }
  if (event === "fail") tone(523.25, 440, 0.3, 0.12);
  if (event === "tap") tone(900, 900, 0.04, 0.06);
  if (event === "blend") tone(180, 90, 0.12, 0.06);
  if (
    useSettings.getState().data.haptics &&
    navigator.vibrate &&
    ["drop", "success", "fail"].includes(event)
  )
    navigator.vibrate(
      event === "drop" ? 10 : event === "fail" ? 60 : [30, 15, 30],
    );
}
export function moveSound(speed: number) {
  if (!audio || !master || !buffer) return;
  if (!swirl) {
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    filter.type = "lowpass";
    source.buffer = buffer;
    source.loop = true;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    swirl = { source, filter, gain };
  }
  swirl.filter.frequency.value = 400 + 1600 * speed;
  swirl.gain.gain.setTargetAtTime(
    Math.min(speed * 0.15, 0.12),
    audio.currentTime,
    0.02,
  );
}
export function stopSound() {
  if (!audio || !swirl) return;
  const end = audio.currentTime + 0.12;
  swirl.gain.gain.cancelScheduledValues(audio.currentTime);
  swirl.gain.gain.linearRampToValueAtTime(0, end);
  swirl.source.stop(end);
  swirl = undefined;
}

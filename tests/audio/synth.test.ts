import { expect, it, vi } from "vitest";
import { activate, sound, moveSound, stopSound } from "../../lib/audio/synth";
import { useSettings } from "../../store/game";
it("allows unsupported audio and obeys haptic settings independently", () => {
  const vibrate = vi.fn();
  Object.defineProperty(navigator, "vibrate", {
    value: vibrate,
    configurable: true,
  });
  activate();
  moveSound(0.5);
  stopSound();
  sound("drop");
  sound("success");
  sound("fail");
  useSettings.getState().update({ haptics: false });
  sound("drop");
  expect(vibrate.mock.calls).toEqual([[10], [[30, 15, 30]], [60]]);
  Reflect.deleteProperty(navigator, "vibrate");
  useSettings.getState().reset();
});

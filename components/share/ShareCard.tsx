import { useEffect, useState, useRef } from "react";
import { useGame, useProgress } from "../../store/game";
import { GlPaintRenderer } from "../../lib/gl/renderer-gl";
import { CpuPaintRenderer } from "../../lib/paint/cpu/renderer";
import type { Renderer } from "../../lib/paint/renderer";
import { pigments, pigmentIds } from "../../lib/color/pigments";
import { replay } from "../../lib/game/replay";
import { download } from "../../lib/share/image";
import { compareQuery } from "../../lib/share/link";
import { t } from "../../lib/i18n/en";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { Chip } from "../ui/Chip";
async function deliver(blob: Blob, name: string) {
  const files = [new File([blob], name, { type: blob.type })];
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
    }
  }
  download(blob, name);
}
export function ShareCard({
  player,
}: {
  player: React.MutableRefObject<Renderer | null>;
}) {
  const { last, events, target } = useGame((s) => s.data),
    { equipped } = useProgress((s) => s.data);
  const host = useRef<HTMLDivElement>(null),
    preview = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [mode, show] = useState(""),
    [template, choose] = useState(0),
    [video, enable] = useState(false),
    [message, say] = useState("");
  useEffect(() => {
    enable(
      typeof HTMLCanvasElement.prototype.captureStream === "function" &&
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported("video/webm"),
    );
    if (!last || !host.current) return;
    const options = {
      quality: "medium" as const,
      style: equipped.style,
      texture: equipped.texture,
    };
    let canvas = document.createElement("canvas"),
      r: Renderer = new GlPaintRenderer();
    canvas.width = canvas.height = 400;
    try {
      r.init(canvas, options);
    } catch {
      r.dispose();
      canvas = document.createElement("canvas");
      canvas.width = canvas.height = 400;
      r = new CpuPaintRenderer();
      r.init(canvas, options);
    }
    player.current = r;
    host.current.replaceChildren(canvas);
    canvas.className = "w-full rounded-xl";
    let frame = 0,
      recorder: MediaRecorder | undefined,
      live = true;
    const fail = () => {
      if (live) {
        say(t.shareFailed);
        if (mode === "video") show("");
      }
    };
    async function card() {
      replay(r, events);
      const blob = await r.snapshotPng(1080);
      const image = await createImageBitmap(blob);
      const c = preview.current?.getContext("2d");
      if (c && last && live) {
        const font = getComputedStyle(document.body).fontFamily;
        c.fillStyle = template === 1 ? last.mixHex : "#F7F5F2";
        c.fillRect(0, 0, 1080, 1080);
        c.fillStyle = "#FFF";
        c.fillRect(48, 48, 984, 984);
        c.drawImage(
          image,
          0,
          Math.round((image.height - 744) / 2),
          image.width,
          744,
          64,
          64,
          952,
          656,
        );
        c.fillStyle = "#16141C";
        c.font = "900 54px " + font;
        c.fillText(t.appName, 96, 805);
        c.font = "700 38px " + font;
        c.fillText(last.mixHex + " · " + last.accuracy + "%", 96, 876);
        if (template === 2) {
          c.font = "600 24px " + font;
          const labels = pigmentIds
            .filter((id) => last.recipe[id])
            .map((id) => pigments[id].label + " ×" + last.recipe[id]);
          for (let i = 0; i < labels.length; i += 4)
            c.fillText(
              labels.slice(i, i + 4).join(" · "),
              96,
              930 + i * 8,
              880,
            );
        } else {
          c.fillStyle = last.mixHex;
          c.fillRect(96, 921, 888, 60);
          if (template === 1) {
            c.beginPath();
            c.arc(865, 697, 110, 0, 2 * Math.PI);
            c.fill();
            c.lineWidth = 10;
            c.strokeStyle = "#fff";
            c.stroke();
          }
        }
      }
      image.close();
      if (live) setReady(true);
    }
    if (mode === "share") {
      setReady(false);
      void card().catch(fail);
    }
    if (mode === "") replay(r, events);
    if (mode === "replay" || mode === "video") {
      try {
        r.clear();
        const capture = document
          .createElement("canvas")
          .getContext("2d", { alpha: false })!;
        capture.canvas.width = capture.canvas.height = canvas.width;
        if (mode === "video") {
          const stream = capture.canvas.captureStream(30),
            parts: Blob[] = [];
          recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
          recorder.ondataavailable = (e) => parts.push(e.data);
          recorder.onerror = fail;
          recorder.onstop = () => {
            stream.getTracks().forEach((track) => track.stop());
            if (!live) return;
            const result = new Blob(parts, { type: "video/webm" });
            const probe = document.createElement("video"),
              url = URL.createObjectURL(result);
            probe.onloadeddata = () => {
              URL.revokeObjectURL(url);
              if (live) {
                void deliver(result, "hueforge.webm").catch(fail);
                show("");
              }
            };
            probe.onerror = () => {
              URL.revokeObjectURL(url);
              fail();
            };
            probe.muted = true;
            probe.src = url;
            probe.load();
          };
          recorder.start();
        }
        const start = performance.now(),
          duration = Math.min(
            mode === "video" ? 8000 : Infinity,
            Math.max(1200, (events.at(-1)?.t ?? 0) / 4 + 500),
          );
        let index = 0;
        const run = (now: number) => {
          index = replay(r, events, (now - start) * 4, index);
          if (mode === "video") capture.drawImage(canvas, 0, 0);
          if (now - start < duration) frame = requestAnimationFrame(run);
          else if (recorder?.state === "recording") recorder.stop();
        };
        frame = requestAnimationFrame(run);
      } catch {
        fail();
      }
    }
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      if (recorder?.state === "recording") recorder.stop();
      player.current = null;
      r.dispose();
      canvas.remove();
    };
  }, [player, last, events, mode, template, equipped]);
  if (!last) return null;
  return (
    <div className="grid gap-2">
      <div
        ref={host}
        className={mode === "replay" || mode === "video" ? "" : "hidden"}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button className="px-4" tone="secondary" onClick={() => show("share")}>
          {t.share}
        </Button>
        <Button
          className="px-4"
          tone="secondary"
          onClick={() => show(mode === "replay" ? "" : "replay")}
        >
          {mode === "replay" ? t.close : t.timeLapse}
        </Button>
        {video && (
          <Button
            className="px-4"
            tone="secondary"
            disabled={mode === "video"}
            onClick={() => show("video")}
          >
            {mode === "video" ? t.recording : t.exportVideo}
          </Button>
        )}
      </div>
      {mode === "share" && (
        <Modal title={t.share} onClose={() => show("")}>
          <div className="grid gap-3">
            <canvas
              className="w-full rounded-xl"
              width={1080}
              height={1080}
              ref={preview}
            />
            <div className="flex flex-wrap justify-center gap-1">
              {t.templates.map((s, i) => (
                <Chip
                  selected={template === i}
                  key={s}
                  onClick={() => choose(i)}
                >
                  {s}
                </Chip>
              ))}
            </div>
            <Button
              disabled={!ready}
              onClick={() =>
                preview.current?.toBlob((b) => {
                  if (b)
                    void deliver(b, "hueforge.png").catch(() =>
                      say(t.shareFailed),
                    );
                })
              }
            >
              {t.export}
            </Button>
            <button
              onClick={async () => {
                const link =
                  location.origin +
                  compareQuery(
                    target.hex,
                    last.accuracy,
                    target.seed ?? target.id,
                  );
                try {
                  await navigator.clipboard.writeText(link);
                  say(t.copied);
                } catch {
                  say(link);
                }
              }}
            >
              {t.copyLink}
            </button>
            <p className="break-all">{message}</p>
          </div>
        </Modal>
      )}
      {mode !== "share" && message && <p>{message}</p>}
    </div>
  );
}

"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { sound, moveSound, stopSound } from "../../lib/audio/synth";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { canSubmit, maxDrops } from "../../lib/game/modes";
import { textures } from "../../lib/game/ranks";
import { day, save, useOnboarding } from "../../store/game";
import { Menu, BookOpen, Pipette, Shuffle, Layers } from "lucide-react";
import dynamic from "next/dynamic";
import type { Studio } from "../../components/game/PaintCanvas";
import { pigmentIds } from "../../lib/color/pigments";
import { HintSheet } from "../../components/game/HintSheet";
import { TargetCard } from "../../components/game/TargetCard";
import { PaintTray } from "../../components/game/PaintTray";
import { MixMeter } from "../../components/game/MixMeter";
import { ActionBar } from "../../components/game/ActionBar";
import { TuningPanel } from "../../components/game/TuningPanel";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Toast } from "../../components/ui/Toast";
import { t } from "../../lib/i18n/en";
import {
  begin,
  finish,
  useGame,
  useProgress,
  useSettings,
  useStats,
} from "../../store/game";
import { mixRecipe } from "../../lib/color/km";
import { count, solveRecipe } from "../../lib/game/recipes";
import { recipeOf, removeDrops } from "../../lib/game/replay";
import { createRng } from "../../lib/game/rng";
import { scoreMix } from "../../lib/game/scoring";
import { generateTarget, difficulty } from "../../lib/game/targets";
import type { PigmentId, ReplayEvent } from "../../lib/types";
const PaintCanvas = dynamic(
  () => import("../../components/game/PaintCanvas").then((m) => m.PaintCanvas),
  {
    loading: () => (
      <div
        className="paint-area mx-auto aspect-square w-full rounded-chip bg-card"
        role="status"
      >
        <span className="sr-only">{t.loading}</span>
      </div>
    ),
  },
);
export default function Play() {
  const game = useGame((s) => s.data);
  if (game.last)
    return (
      <main className="my-auto grid gap-4 text-center">
        <Link href="/result" className="nav-pill bg-card">
          {t.results}
        </Link>
        <Button onClick={() => begin()}>{t.play}</Button>
      </main>
    );
  if (game.handoff)
    return (
      <main className="my-auto grid gap-4 text-center">
        <h1>{t.handoff}</h1>
        <p>{t.secret}</p>
        <Button
          onClick={() =>
            useGame
              .getState()
              .update({ serial: game.serial + 1, handoff: false })
          }
        >
          {t.ready}
        </Button>
      </main>
    );
  return <Round key={game.serial} />;
}
function Round() {
  const router = useRouter(),
    api = useRef<Studio | null>(null);
  const { data: game, update } = useGame(),
    { target, events, mode, level } = game;
  const settings = useSettings((s) => s.data),
    { equipped } = useProgress((s) => s.data);
  const rounds = useStats((s) => s.data.rounds);
  const [mix, setMix] = useState(0),
    [shake, setShake] = useState(0),
    [message, toast] = useState(""),
    [dialog, show] = useState(""),
    [tune, setTune] = useState(false);
  const recipe = recipeOf(events),
    n = count(recipe),
    hex = n ? mixRecipe(recipe) : "";
  const learn = target.id === "tutorial" && target.recipe !== undefined,
    zen = mode === "zen";
  const [backdrop, paper] = useState(0);
  const limit = maxDrops(mode, level),
    ready = zen ? n > 0 : canSubmit(mode, n, mix) && (!learn || n === 2);
  const stage = n < 2 ? n : ready ? 3 : 2;
  function complete() {
    useOnboarding.getState().update({ done: true });
    begin();
  }
  const [now, setNow] = useState(() => Date.now()),
    [peek, setPeek] = useState(0);
  const elapsed = (now - game.started) / 1000;
  const expired = mode === "timed" && elapsed >= 60;
  const budget = Math.max(0, game.peek - (peek ? (now - peek) / 1000 : 0));
  const blind = mode === "blind" && elapsed >= 3 && (!peek || budget === 0);
  const played = useStats((s) => s.data.daily) === day() && mode === "daily";
  useEffect(() => {
    if ((mode !== "timed" && mode !== "blind") || expired) return;
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [mode, expired]);
  function release() {
    if (peek) {
      update({ peek: Math.max(0, game.peek - (Date.now() - peek) / 1000) });
      setPeek(0);
    }
  }
  const best =
    mode === "duel"
      ? 0
      : rounds.reduce(
          (v, s) => (s.targetHex === target.hex ? Math.max(v, s.accuracy) : v),
          0,
        );
  useEffect(() => {
    setTune(
      process.env.NODE_ENV !== "production" &&
        new URLSearchParams(location.search).get("tune") === "1",
    );
  }, []);
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => toast(""), 2200);
      return () => clearTimeout(timer);
    }
  }, [message]);
  const needHint = Boolean(game.hints || dialog === "hint");
  const solution = useMemo(
    () => (needHint ? solveRecipe(target.hex, limit) : {}),
    [needHint, target.hex, limit],
  );
  function place() {
    const next: ReplayEvent[] = [];
    for (const id of pigmentIds)
      for (let j = 0; j < (solution[id] ?? 0); j++) {
        const rand = createRng(target.id + "-" + next.length);
        next.push({
          kind: "drop",
          pigment: id,
          x: 0.42 + 0.16 * rand(),
          y: 0.42 + 0.16 * rand(),
          t: 0,
        });
      }
    replace(next);
  }
  useEffect(() => stopSound, []);
  function sync() {
    if (api.current) update({ events: api.current.events.slice() });
  }
  function add(id: PigmentId) {
    if (learn && (n >= 2 || id !== (n ? "blue" : "yellow")))
      return toast(t.learn[stage]!);
    if (expired || played) return;
    if (n >= limit) return toast(t.max);
    const rng = createRng(target.id + "-" + n);
    sound("drop");
    const x = 0.42 + 0.16 * rng(),
      y = 0.42 + 0.16 * rng();
    if (!api.current) {
      update({
        events: [...events, { kind: "drop", x, y, t: 0, pigment: id }],
      });
      return;
    }
    api.current.add(id, x, y);
    sync();
  }
  function replace(next: ReplayEvent[]) {
    if (!next.some((e) => e.kind === "drop")) next = [];
    api.current?.replace(next);
    setMix(0);
    update({ events: next });
    show("");
  }
  function done() {
    if (expired || played) return;
    if (!ready) {
      setShake((x) => x + 1);
      return toast(
        mode === "timed" && n < 3 ? t.three : n ? t.blend : t.addPaint,
      );
    }
    if (learn) {
      show("learn");
      return;
    }
    if (zen) {
      save(recipe, 0, t.freeMix);
      toast(t.saved);
      return;
    }
    const result = finish(recipe, api.current?.events ?? events);
    sound(result.stars ? "success" : "fail");
    if (!useGame.getState().data.handoff) router.replace("/result");
  }
  if (played || expired)
    return (
      <main className="my-auto grid gap-4 text-center">
        <h1>{played ? t.dayPlayed : t.timeUp}</h1>
        <Button onClick={() => router.replace("/modes")}>{t.modes}</Button>
        {expired && <Button onClick={() => begin(mode)}>{t.retry}</Button>}
      </main>
    );
  return (
    <main className="flex grow flex-col justify-center gap-2">
      <nav className="flex items-center justify-between gap-2 text-sm font-bold">
        <Link
          prefetch={false}
          href="/modes"
          className="nav-pill bg-accent-soft"
        >
          {learn ? t.tutorial : t.modeNames[mode]}
          {level && !zen
            ? " · " +
              (mode === "duel" || mode === "palette"
                ? game.series.length + 1
                : level)
            : ""}
        </Link>
        <Link
          prefetch={false}
          href="/swatchbook"
          className="nav-pill ml-auto bg-card"
        >
          <BookOpen size={16} />
          {t.collection}
        </Link>
        <Button
          tone="secondary"
          aria-label={t.menu}
          onClick={() => show("menu")}
        >
          <Menu size={20} />
        </Button>
      </nav>
      {learn ? (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-accent-soft px-3 text-sm">
          <b>
            {stage + 1}/5 · {t.learn[stage]}
          </b>
          <button onClick={complete}>{t.skip}</button>
        </div>
      ) : (
        <nav className="flex justify-between gap-1 text-sm font-semibold">
          <Link
            prefetch={false}
            className="nav-pill bg-ink text-surface"
            href="/modes"
          >
            <Layers size={16} />
            {t.all}
          </Link>
          <Link prefetch={false} className="nav-pill bg-card" href="/pick">
            <Pipette size={16} />
            {t.pick}
          </Link>
          {mode === "classic" ? (
            <button
              className="nav-pill bg-card"
              onClick={() =>
                begin(
                  mode,
                  level,
                  generateTarget("shuffle-" + game.serial, difficulty(level)),
                )
              }
            >
              <Shuffle size={16} />
              {t.shuffle}
            </button>
          ) : (
            <div className="nav-pill bg-card">
              {mode === "timed"
                ? Math.ceil(60 - elapsed) + "s"
                : mode === "endless"
                  ? t.streak + " " + game.series.length
                  : n + " / " + limit}
            </div>
          )}
        </nav>
      )}
      {zen ? (
        <select
          className="min-h-11 rounded-xl bg-card px-3"
          value={backdrop}
          aria-label={t.backdrop}
          onChange={(e) => paper(+e.target.value)}
        >
          {t.backdrops.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      ) : blind ? (
        <div className="nav-pill h-[72px] bg-card">{t.hidden}</div>
      ) : (
        <TargetCard target={target} best={best} />
      )}
      {mode === "blind" && (
        <button
          className="rounded-xl bg-strong"
          disabled={!budget}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setPeek(Date.now());
          }}
          onLostPointerCapture={release}
          onKeyDown={(e) => {
            if (!peek && e.key === " ") setPeek(Date.now());
          }}
          onKeyUp={release}
          onBlur={release}
        >
          {t.peek} · {Math.ceil(budget)}s
        </button>
      )}
      {n > 0 ? (
        <PaintCanvas
          api={api}
          events={events}
          tint={hex || "transparent"}
          skin={equipped.skin}
          style={equipped.style}
          texture={zen ? (textures[backdrop] ?? "paper") : equipped.texture}
          backdrop={zen ? backdrop : 0}
          quality={settings.quality}
          tilt={settings.tilt}
          onMix={(v) => {
            if (mix < 0.6 && v >= 0.6) sound("blend");
            setMix(v);
          }}
          onToast={toast}
          onSpeed={moveSound}
          onUp={() => {
            stopSound();
            sync();
          }}
        />
      ) : (
        <div className="paint-area mx-auto grid aspect-square w-full place-items-center rounded-chip bg-[#f7f5ef] text-sm text-[#5c5866] shadow-soft">
          {t.emptyPaint}
        </div>
      )}
      <MixMeter
        value={mix}
        hex={hex}
        delta={
          hex && !blind && !zen ? scoreMix(target.hex, hex).deltaE : Infinity
        }
        shake={shake}
      />
      <PaintTray
        hints={
          learn
            ? n === 0
              ? ["yellow"]
              : n === 1
                ? ["blue"]
                : []
            : pigmentIds.filter((id) => solution[id]).slice(0, 3)
        }
        recipe={recipe}
        onTap={add}
      />
      {dialog === "learn" && (
        <Modal title={t.learn[4]} onClose={complete}>
          <Button className="w-full" onClick={complete}>
            {t.play}
          </Button>
        </Modal>
      )}
      <ActionBar
        zen={zen}
        n={n}
        undo={() => replace(removeDrops(api.current?.events ?? events, false))}
        toss={() => replace(removeDrops(api.current?.events ?? events, true))}
        trash={() => (n > 4 ? show("trash") : replace([]))}
        ready={ready}
        done={done}
        hint={() => show("hint")}
        disabled={game.hints === 3 || learn || zen}
      />
      {tune && <TuningPanel />}
      <Toast message={message} />
      {dialog === "trash" && (
        <Modal title={t.clear} onClose={() => show("")}>
          <Button className="w-full" onClick={() => replace([])}>
            {t.yes}
          </Button>
        </Modal>
      )}
      {dialog === "menu" && (
        <Modal title={t.menu} onClose={() => show("")}>
          <div className="grid gap-1">
            {Object.entries({
              "/": t.home,
              "/modes": t.modes,
              "/shop": t.shop,
              "/stats": t.stats,
              "/settings": t.settings,
            }).map(([path, title]) => (
              <Link
                prefetch={false}
                key={path}
                href={path}
                className="nav-pill bg-surface"
              >
                {title}
              </Link>
            ))}
          </div>
        </Modal>
      )}
      {dialog === "hint" && (
        <HintSheet solution={solution} place={place} close={() => show("")} />
      )}
    </main>
  );
}

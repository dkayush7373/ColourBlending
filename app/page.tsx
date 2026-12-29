"use client";
import { begin, tutorial, useOnboarding } from "../store/game";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { t } from "../lib/i18n/en";
import { Button } from "../components/ui/Button";
import dynamic from "next/dynamic";
const PaintChip = dynamic(() =>
  import("../components/ui/Card").then((m) => m.PaintChip),
);
import { Icon } from "../components/ui/Icon";
import { Modal } from "../components/ui/Modal";
import { ProgressBar } from "../components/ui/ProgressBar";
import { StarRating } from "../components/ui/StarRating";
import { Badge } from "../components/ui/Badge";

export default function Home() {
  const router = useRouter();
  const [index, setIndex] = useState<number | null>(null);
  const step = index === null ? undefined : t.guide[index];
  const close = () => setIndex(null);
  return (
    <main className="flex grow flex-col items-center justify-center gap-6 py-4 text-center">
      <Image
        src="/swirl.avif"
        alt=""
        width={640}
        height={640}
        priority
        decoding="sync"
        unoptimized
        className="h-auto w-[min(90%,38svh)] drop-shadow-md"
      />
      <div className="space-y-4">
        <h1 className="display">
          {t.title}
          <span className="relative inline-block">
            {t.hue}
            <svg
              aria-hidden="true"
              className="absolute inset-x-0 top-full w-full text-accent"
              viewBox="0 0 84 8"
              fill="currentColor"
            >
              <path d="M0 6Q30 -3 84 2L75 3L82 4Q36 3 2 8L7 6Z" />
            </svg>
          </span>
        </h1>
        <p className="mx-auto max-w-xs text-ink-soft">{t.intro}</p>
      </div>
      <div className="grid w-full max-w-xs gap-2">
        <Button
          className="py-4"
          onClick={() => {
            if (useOnboarding.getState().data.done) begin();
            else tutorial();
            router.push("/play");
          }}
        >
          {t.play}
          <Icon icon={ArrowRight} />
        </Button>
        <div className="flex justify-evenly">
          <Button tone="quiet" onClick={() => router.push("/modes")}>
            {t.modes}
          </Button>
          <Button
            tone="quiet"
            className="px-2"
            onClick={() => setIndex(0)}
            aria-haspopup="dialog"
          >
            {t.how}
          </Button>
        </div>
      </div>
      {index !== null && step && (
        <Modal title={t.how} onClose={close}>
          <div aria-live="polite" aria-atomic className="space-y-3 text-left">
            <div className="flex min-h-12 items-center justify-between gap-4">
              <Badge>
                {index + 1} / {t.guide.length}
              </Badge>
              {index === 0 ? (
                <PaintChip hex="#E6199B" />
              ) : index === 1 ? (
                <div className="w-1/2">
                  <ProgressBar value={0.6} label={step.title} />
                </div>
              ) : (
                <StarRating value={3} />
              )}
            </div>
            <h3 className="text-h2 font-bold tracking-tight">{step.title}</h3>
            <p className="text-ink-soft">{step.body}</p>
          </div>
          <div className="mt-6 flex items-center gap-3">
            {index > 0 && (
              <Button
                aria-label={t.back}
                tone="quiet"
                onClick={() => setIndex(index - 1)}
              >
                <Icon icon={ChevronLeft} />
              </Button>
            )}
            {index === t.guide.length - 1 ? (
              <Button className="grow" onClick={close}>
                {t.finish}
              </Button>
            ) : (
              <Button className="grow" onClick={() => setIndex(index + 1)}>
                {t.next}
                <Icon icon={ArrowRight} />
              </Button>
            )}
          </div>
        </Modal>
      )}
    </main>
  );
}

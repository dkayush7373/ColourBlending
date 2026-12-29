"use client";
import { useRef, useEffect, useId } from "react";
import { X } from "lucide-react";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { t } from "../../lib/i18n/en";
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const backdrop = (event: MouseEvent) => {
      if (event.target === dialog) closeRef.current();
    };
    dialog.addEventListener("click", backdrop);
    return () => {
      dialog.removeEventListener("click", backdrop);
      dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-chip bg-card p-5 text-ink shadow-soft backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={id}>{title}</h2>
        <Button tone="quiet" aria-label={t.close} onClick={onClose}>
          <Icon icon={X} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}

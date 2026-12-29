"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { stores } from "../../store/game";
import { t } from "../../lib/i18n/en";
import { Modal } from "./Modal";
import { Button } from "./Button";
export function Reset() {
  const [open, show] = useState(false),
    router = useRouter();
  return (
    <>
      <Button tone="secondary" onClick={() => show(true)}>
        {t.reset}
      </Button>
      {open && (
        <Modal title={t.reset} onClose={() => show(false)}>
          <p>{t.confirmReset}</p>
          <Button
            className="mt-4 w-full"
            onClick={() => {
              stores.forEach((s) => s.getState().reset());
              show(false);
              router.replace("/");
            }}
          >
            {t.reset}
          </Button>
        </Modal>
      )}
    </>
  );
}

"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** A panel that slides in from the side. It closes with the cross, the Esc key, or a press outside it. */
export function Sheet({ open, onOpenChange, title, note, side = "right", children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; note: string; side?: "left" | "right"; children: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-deep/70 data-[state=open]:animate-[fade_.2s]" />
        <Dialog.Content className={cn("fixed inset-y-0 z-50 flex w-[min(460px,88vw)] flex-col bg-chalk text-ink shadow-2xl", side === "right" ? "right-0 data-[state=open]:animate-[from-right_.26s_cubic-bezier(.2,.8,.2,1)]" : "left-0 data-[state=open]:animate-[from-left_.26s_cubic-bezier(.2,.8,.2,1)]")}>
          <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-3">
            <div>
              <Dialog.Title className="text-2xl">{title}</Dialog.Title>
              <Dialog.Description className="text-moss">{note}</Dialog.Description>
            </div>
            <Dialog.Close className="-mr-2 grid size-12 place-items-center rounded-[5px] hover:bg-black/10" aria-label="Close"><CloseIcon /></Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

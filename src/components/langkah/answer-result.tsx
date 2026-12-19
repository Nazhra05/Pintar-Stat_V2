"use client";

import { useEffect, useRef, useState } from "react";
import { Feedback, type FeedbackTone } from "./langkah-frame";

/**
 * The result of one answer (DESIGN.md section 4): a short verdict first, and the reason only
 * when the learner asks with "Kenapa?". Content-free: every Langkah passes its own text and
 * reason. Give it a `key` that changes per attempt so a new answer starts closed again.
 * Place it in a `<div className="lk-result-slot" role="status">`, which announces it.
 */
export function AnswerResult({ tone, text, reason }: { tone: FeedbackTone; text: string; reason?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // The reason makes the result taller: keep it clear of the fixed dock.
  useEffect(() => {
    if (open) ref.current?.scrollIntoView({ block: "nearest" });
  }, [open]);
  return (
    <div ref={ref} className="lk-result-scroll">
      <Feedback
        tone={tone}
        live={false}
        links={reason && !open ? [{ label: "Kenapa?", onClick: () => setOpen(true) }] : []}
      >
        {open && reason ? `${text} ${reason}` : text}
      </Feedback>
    </div>
  );
}

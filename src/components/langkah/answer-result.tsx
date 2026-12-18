"use client";

import { useState } from "react";
import { Feedback, type FeedbackTone } from "./langkah-frame";

/**
 * The result of one answer (DESIGN.md section 4): a short verdict first, and the reason only
 * when the learner asks with "Kenapa?". Content-free: every Langkah passes its own text and
 * reason. Give it a `key` that changes per attempt so a new answer starts closed again.
 */
export function AnswerResult({ tone, text, reason }: { tone: FeedbackTone; text: string; reason?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Feedback tone={tone} links={reason && !open ? [{ label: "Kenapa?", onClick: () => setOpen(true) }] : []}>
      {open && reason ? `${text} ${reason}` : text}
    </Feedback>
  );
}

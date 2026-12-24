"use client";

import { useState } from "react";
import { judgeChoice, type ChoiceQuestion } from "@/domain/learning/kelas-7-choice";
import { IlaChoiceList, type AnswerStatus } from "./ila/ila-answer";
import type { IlaDockFeedback } from "./ila/ila-shell";

interface Answer {
  readonly selectedId: string | null;
  readonly checked: boolean;
}

const EMPTY_ANSWER: Answer = { selectedId: null, checked: false };

/** Answers of the choice questions of one Langkah, with the dock that checks them. */
export function useChoiceAnswers() {
  const [answers, setAnswers] = useState<Readonly<Record<string, Answer>>>({});

  const put = (question: ChoiceQuestion, answer: Answer) =>
    setAnswers((previous) => ({ ...previous, [question.id]: answer }));

  const statusOf = (question: ChoiceQuestion, answer: Answer): AnswerStatus => {
    if (!answer.checked || !answer.selectedId) return "idle";
    return judgeChoice(question, answer.selectedId).isCorrect ? "right" : "wrong";
  };

  return {
    reset: () => setAnswers({}),
    list: (question: ChoiceQuestion) => {
      const answer = answers[question.id] ?? EMPTY_ANSWER;
      return (
        <IlaChoiceList
          label={question.prompt}
          options={question.options}
          selectedId={answer.selectedId}
          status={statusOf(question, answer)}
          onSelect={(selectedId) => put(question, { selectedId, checked: false })}
        />
      );
    },
    dock: (question: ChoiceQuestion, onNext: () => void, nextLabel = "Lanjut") => {
      const answer = answers[question.id] ?? EMPTY_ANSWER;
      const status = statusOf(question, answer);
      const feedback: IlaDockFeedback | null =
        status === "idle"
          ? null
          : {
              kind: status,
              label: status === "right" ? "Tepat!" : "Belum tepat.",
              whyText: judgeChoice(question, answer.selectedId!).whyText,
            };
      if (status === "right") {
        return { feedback, primaryLabel: nextLabel, primaryDisabled: false, onPrimary: onNext };
      }
      if (status === "wrong") {
        return {
          feedback,
          primaryLabel: "Coba lagi",
          primaryDisabled: false,
          onPrimary: () => put(question, EMPTY_ANSWER),
        };
      }
      return {
        feedback,
        primaryLabel: "Periksa",
        primaryDisabled: !answer.selectedId,
        onPrimary: () => put(question, { ...answer, checked: true }),
      };
    },
  };
}

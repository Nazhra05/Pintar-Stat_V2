export type RetryStage = "none" | "message" | "hint" | "answer";

// Free retries (docs/content/README.md): the first wrong attempt gets a message,
// the second a hint, the third shows the answer with "Lanjut".
export function retryStage(wrongAttempts: number): RetryStage {
  if (wrongAttempts <= 0) return "none";
  if (wrongAttempts === 1) return "message";
  if (wrongAttempts === 2) return "hint";
  return "answer";
}

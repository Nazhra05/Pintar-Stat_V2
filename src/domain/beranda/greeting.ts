import type { LearnerPath } from "@/domain/learning/learner-path";

export type GreetingState = "new" | "progress" | "return" | "finished";

const RETURN_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export function greetingStateOf(path: LearnerPath, now: Date): GreetingState {
  if (!path.course && path.completedCourse) return "finished";
  if (!path.lastCompletedAt) return "new";
  return now.getTime() - path.lastCompletedAt.getTime() >= RETURN_AFTER_MS ? "return" : "progress";
}

export function greetingOf(state: GreetingState, fullName: string, title: string | null) {
  const firstName = fullName.split(/\s+/)[0] ?? fullName;
  switch (state) {
    case "new":
      return {
        heading: `Selamat datang, ${firstName}`,
        body: "Mulai dari Langkah pertama. Cukup 2 sampai 4 menit.",
      };
    case "progress":
      return {
        heading: `Lanjut, ${firstName}`,
        body: "Satu Langkah lagi hari ini sudah cukup.",
      };
    case "return":
      return {
        heading: `Selamat kembali, ${firstName}`,
        body: "Belajarmu tersimpan. Lanjutkan dari Langkah berikutnya.",
      };
    case "finished":
      return {
        heading: `Selamat, ${firstName}`,
        body: `Kamu menyelesaikan semua Kelas yang tersedia dan menyandang gelar ${title ?? "baru"}.`,
      };
  }
}

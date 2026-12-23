export const FULL_NAME_MAX = 100;

export interface RegistrationInput {
  readonly fullName: string;
  readonly opdId: string;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationInput, string>>;

export function validateRegistration(input: RegistrationInput, opdIds: readonly string[]) {
  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  const errors: RegistrationErrors = {};

  if (fullName === "") errors.fullName = "Isi nama lengkapmu.";
  else if (fullName.length < 2 || !/\p{L}/u.test(fullName)) errors.fullName = "Tulis nama dengan huruf, minimal 2 karakter.";
  else if (fullName.length > FULL_NAME_MAX) errors.fullName = `Nama paling panjang ${FULL_NAME_MAX} karakter.`;

  if (!opdIds.includes(input.opdId)) errors.opdId = "Pilih OPD tempatmu bertugas.";

  return { fullName, errors };
}

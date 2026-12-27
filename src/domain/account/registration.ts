export const FULL_NAME_MAX = 100;

/** Where somebody comes from; the values of `opd_kind` in the database. */
export type OpdKind = "opd" | "bps" | "umum";

export interface RegistrationInput {
  readonly fullName: string;
  readonly opdId: string;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationInput, string>>;

/** The public has nothing an admin could check, and nobody else could approve an admin. */
export function statusAtRegistration(kind: OpdKind, isAdmin: boolean): "pending" | "approved" {
  return kind === "umum" || isAdmin ? "approved" : "pending";
}

/** Who may send the form: a new or rejected account, and the public, which was never checked and may have chosen by mistake. */
export function mayRegister(account: { readonly status: string; readonly opdKind: OpdKind } | null): boolean {
  return !account || account.status === "rejected" || account.opdKind === "umum";
}

export function validateRegistration(input: RegistrationInput, opdIds: readonly string[]) {
  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  const errors: RegistrationErrors = {};

  if (fullName === "") errors.fullName = "Isi nama lengkapmu.";
  else if (fullName.length < 2 || !/\p{L}/u.test(fullName)) errors.fullName = "Tulis nama dengan huruf, minimal 2 karakter.";
  else if (fullName.length > FULL_NAME_MAX) errors.fullName = `Nama paling panjang ${FULL_NAME_MAX} karakter.`;

  if (!opdIds.includes(input.opdId)) errors.opdId = "Pilih OPD tempatmu bertugas.";

  return { fullName, errors };
}

/** The admins (PRD section 2) are the Google emails in ADMIN_EMAIL, separated by commas. */
export function isAdminEmail(email: string, adminEmails: string | undefined): boolean {
  if (!email) return false;
  const admins = (adminEmails ?? "").split(",").map((entry) => entry.trim().toLowerCase());
  return admins.includes(email.toLowerCase());
}

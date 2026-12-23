/** The app has one admin (PRD section 2), identified by the Google email in ADMIN_EMAIL. */
export function isAdminEmail(email: string, adminEmail: string | undefined): boolean {
  const admin = adminEmail?.trim().toLowerCase();
  return Boolean(admin) && email.toLowerCase() === admin;
}

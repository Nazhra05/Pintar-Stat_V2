const HOME = "/beranda";
const ORIGIN = "http://app";

/** The page to open after sign-in. Anything that could leave the app falls back to Beranda. */
export function safeReturnPath(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !value.startsWith("/")) return HOME;
  const url = URL.parse(value, ORIGIN);
  // "/.//host" parses to our origin, but its pathname is "//host": an external URL for the browser.
  if (!url || url.origin !== ORIGIN || url.pathname.startsWith("//")) return HOME;
  return url.pathname + url.search;
}

export function loginHref(returnTo: string): string {
  return `/masuk?${new URLSearchParams({ kembali: returnTo })}`;
}

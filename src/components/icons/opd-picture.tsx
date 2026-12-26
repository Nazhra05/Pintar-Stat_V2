import type { ReactNode } from "react";

const SKY = "#4CC1F1";
const GOLD = "#FFC857";
const TEAL = "#5CCDB6";
const CORAL = "#FF8F87";
const VIOLET = "#9A8FF2";

const OFFICE = (
  <>
    <path d="M9 41V17l15-9 15 9v24Z" fill={SKY} />
    <path d="M20 41v-9h8v9Z" fill={GOLD} />
    <path d="M16 22h3M29 22h3M16 28h3M29 28h3" />
  </>
);

/** One object for what each OPD looks after, by its slug. */
const PICTURES: Readonly<Record<string, ReactNode>> = {
  "diskominfo-solsel": (
    <>
      <path d="m24 20 9 22H15Z" fill={SKY} />
      <path d="M19 33h10" />
      <circle cx="24" cy="16" r="4.5" fill={GOLD} />
      <path d="M15 24a11 11 0 0 1 0-16M33 24a11 11 0 0 0 0-16M9 28a18 18 0 0 1 0-24M39 28a18 18 0 0 0 0-24" fill="none" />
    </>
  ),
  "disdukcapil-solsel": (
    <>
      <rect x="4" y="11" width="40" height="27" rx="4" fill="#FFFFFF" />
      <path d="M4 18v-3a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v3Z" fill={SKY} />
      <circle cx="15" cy="25" r="3.6" fill={GOLD} />
      <path d="M9 34c0-7 12-7 12 0Z" fill={GOLD} />
      <path d="M27 25h11M27 31h7" />
    </>
  ),
  "dppkbppa-solsel": (
    <>
      <circle cx="14" cy="13" r="5" fill={GOLD} />
      <circle cx="34" cy="13" r="5" fill={GOLD} />
      <path d="M5 41V29c0-12 18-12 18 0v12Z" fill={VIOLET} />
      <path d="M25 41V29c0-12 18-12 18 0v12Z" fill={CORAL} />
      <circle cx="24" cy="26" r="4" fill={GOLD} />
      <path d="M17 41v-3c0-9 14-9 14 0v3Z" fill={TEAL} />
    </>
  ),
  "dpmptsp-solsel": (
    <>
      <path d="M11 42V6h26v36Z" fill="#FFFFFF" />
      <path d="M11 6l17 6v34l-17-4Z" fill={TEAL} />
      <circle cx="23" cy="28" r="1.6" fill={GOLD} />
      <path d="M5 42h6M37 42h6" />
    </>
  ),
  "distan-solsel": (
    <>
      <path d="M24 34V17" />
      <path d="M24 22C9 23 7 13 8 7c11 0 16 6 16 15Z" fill={TEAL} />
      <path d="M24 26c14 1 17-8 16-14-10 0-16 5-16 14Z" fill={TEAL} />
      <path d="M8 42c2-11 30-11 32 0Z" fill={GOLD} />
    </>
  ),
  "disnakertrans-solsel": (
    <>
      <path d="M17 14V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" fill="none" />
      <rect x="4" y="14" width="40" height="27" rx="4" fill={GOLD} />
      <path d="M4 26h40" />
      <rect x="20" y="22" width="8" height="8" rx="2" fill="#FFFFFF" />
    </>
  ),
  "bpkd-solsel": (
    <>
      <path d="M5 27v11c0 5 22 5 22 0V27Z" fill={GOLD} />
      <path d="M5 33c0 5 22 5 22 0" fill="none" />
      <ellipse cx="16" cy="27" rx="11" ry="4" fill="#FFE7AE" />
      <circle cx="32" cy="16" r="11" fill={GOLD} />
      <path d="M28 21v-10h4a3 3 0 0 1 0 6h-4m4 0 4 4" fill="none" />
    </>
  ),
  "bappeda-solsel": (
    <>
      <path d="M17 34c0-6-7-8-7-17a14 14 0 0 1 28 0c0 9-7 11-7 17Z" fill={GOLD} />
      <path d="M17 34h14v5a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4Z" fill={SKY} />
      <path d="M19 20l5 5 5-5M24 25v9" fill="none" />
    </>
  ),
  "disperindagkop-solsel": (
    <>
      <path d="M8 20v22h32V20Z" fill="#FFFFFF" />
      <path d="M9 6h30l5 13c0 6-10 6-10 0 0 6-10 6-10 0 0 6-10 6-10 0 0 6-10 6-10 0Z" fill={CORAL} />
      <path d="M14 19 17 6M24 19V6M34 19 31 6" />
      <path d="M26 42V30h9v12Z" fill={SKY} />
      <path d="M13 30h8v6h-8Z" fill={GOLD} />
    </>
  ),
  "disdik-solsel": (
    <>
      <path d="M12 21v13c0 6 24 6 24 0V21Z" fill={VIOLET} />
      <path d="M24 8 2 19l22 11 22-11Z" fill={VIOLET} />
      <path d="M40 22v12" />
      <circle cx="40" cy="36" r="3" fill={GOLD} />
    </>
  ),
  "dinkes-solsel": (
    <>
      <rect x="5" y="5" width="38" height="38" rx="10" fill={CORAL} />
      <path d="M20 13h8v7h7v8h-7v7h-8v-7h-7v-8h7Z" fill="#FFFFFF" />
    </>
  ),
  "pupr-solsel": (
    <>
      <path d="M3 28h42v7H3Z" fill={GOLD} />
      <path d="M12 42V8h5v34ZM31 42V8h5v34Z" fill={SKY} />
      <path d="M3 26 14 12c4 16 16 16 20 0l11 14" fill="none" />
    </>
  ),
  "dinsos-solsel": (
    <>
      <path d="M24 27C8 17 13 5 20 6c3 0 4 3 4 3s1-3 4-3c7-1 12 11-4 21Z" fill={CORAL} />
      <path d="M4 32c6-4 10 1 15 2h6c4 0 4 5 0 5h-7 9l13-7c4-2 6 2 3 4l-15 9H4Z" fill={GOLD} />
    </>
  ),
  "dishub-solsel": (
    <>
      <rect x="7" y="6" width="34" height="31" rx="6" fill={SKY} />
      <path d="M12 12h24v12H12Z" fill="#FFFFFF" />
      <path d="M11 37h7v5h-7ZM30 37h7v5h-7Z" fill={VIOLET} />
      <circle cx="14" cy="30.5" r="2" fill={GOLD} />
      <circle cx="34" cy="30.5" r="2" fill={GOLD} />
    </>
  ),
  "dlh-solsel": (
    <>
      <path d="M21 28h6v15h-6Z" fill={GOLD} />
      <path d="M24 4c7 0 9 5 8 8 8 1 9 9 4 13-3 6-8 6-12 4-4 2-9 2-12-4-5-4-4-12 4-13-1-3 1-8 8-8Z" fill={TEAL} />
      <path d="M24 32V17M24 24l5-4" />
    </>
  ),
  "bpbd-solsel": (
    <>
      <path d="M24 4 41 10v13c0 10-7 17-17 21C14 40 7 33 7 23V10Z" fill={SKY} />
      <path d="M24 13 35 32H13Z" fill={GOLD} />
      <path d="M24 20v5M24 28.5v.1" />
    </>
  ),
};

/** The picture of an OPD: what it looks after, or an office for one without a drawing of its own. */
export function OpdPicture({ slug }: { readonly slug: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      stroke="#0E1A2B"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PICTURES[slug] ?? OFFICE}
    </svg>
  );
}

import "./beranda.css";

/** Shown to an agent whose registration the admin has not decided yet (FR-10). */
export function PendingNotice({ children }: { children: string }) {
  return (
    <p className="bd-pending" role="note">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="2" />
        <path d="M12 7.4V12l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>
        <strong>Akunmu sedang diperiksa admin.</strong> {children}
      </span>
    </p>
  );
}

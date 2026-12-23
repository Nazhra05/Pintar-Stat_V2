import Link from "next/link";

/** Moves the admin between the agent app and /admin. It grants nothing: each page checks access itself. */
export function RoleSwitch({
  current,
  agentHref = "/beranda",
}: {
  readonly current: "agen" | "admin";
  readonly agentHref?: string;
}) {
  return (
    <nav className="role-switch" aria-label="Ganti peran">
      <Link href={agentHref} aria-current={current === "agen" ? "true" : undefined}>
        Agen
      </Link>
      <Link href="/admin" aria-current={current === "admin" ? "true" : undefined}>
        Admin
      </Link>
    </nav>
  );
}

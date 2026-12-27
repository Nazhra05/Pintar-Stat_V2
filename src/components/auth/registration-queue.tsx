"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { decide } from "@/app/admin/actions";
import { shortOpdName } from "@/components/shell/nav-items";

interface PendingRegistration {
  readonly id: string;
  readonly fullName: string;
  readonly email: string;
  readonly opdId: string;
  readonly opdName: string;
  /** Set when an account that was approved before asks to move. */
  readonly previousOpdName: string | null;
  readonly registeredAt: Date;
}

const DATE = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function DecisionButtons({ fullName }: { fullName: string }) {
  const { pending } = useFormStatus();
  return (
    <>
      <button
        type="submit"
        name="decision"
        value="rejected"
        className="ps-btn ps-btn--secondary ps-btn--sm"
        disabled={pending}
        aria-label={`Tolak ${fullName}`}
      >
        Tolak
      </button>
      <button
        type="submit"
        name="decision"
        value="approved"
        className="ps-btn ps-btn--sm"
        disabled={pending}
        aria-label={`Setujui ${fullName}`}
      >
        Setujui
      </button>
    </>
  );
}

export function RegistrationQueue({
  registrations,
}: {
  readonly registrations: readonly PendingRegistration[];
}) {
  const [message, action] = useActionState(decide, null);

  return (
    <>
      <p className="ad-message" role="status">
        {message}
      </p>
      {registrations.length === 0 ? (
        <p className="ad-empty">
          Tidak ada pendaftaran yang menunggu. Pendaftar baru akan muncul di sini.
        </p>
      ) : (
        <ul className="ad-list">
          {registrations.map((registration) => (
            <li key={registration.id} className="ad-row">
              <div className="ad-person">
                <h2>{registration.fullName}</h2>
                <p>{shortOpdName(registration.opdName)}</p>
                {registration.previousOpdName ? (
                  <p className="ad-meta">Pindah dari {shortOpdName(registration.previousOpdName)}</p>
                ) : null}
                <p className="ad-meta">{registration.email}</p>
                <p className="ad-meta">Mendaftar {DATE.format(registration.registeredAt)}</p>
              </div>
              <form className="ad-decision" action={action}>
                <input type="hidden" name="userId" value={registration.id} />
                <input type="hidden" name="fullName" value={registration.fullName} />
                <input type="hidden" name="opdId" value={registration.opdId} />
                <DecisionButtons fullName={registration.fullName} />
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

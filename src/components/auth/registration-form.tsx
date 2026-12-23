"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { submitRegistration } from "@/app/daftar/actions";
import { signInWithGoogle } from "@/app/masuk/actions";
import { shortOpdName } from "@/components/shell/nav-items";
import {
  FULL_NAME_MAX,
  validateRegistration,
  type RegistrationErrors,
} from "@/domain/account/registration";
import { AccountRecord } from "./account-record";
import { AuthScreen } from "./auth-screen";
import { AuthTitle } from "./auth-title";
import { Spinner } from "./spinner";

export function RegistrationForm({
  email,
  initialName,
  initialOpdId,
  rejected,
  opds,
}: {
  readonly email: string;
  readonly initialName: string;
  readonly initialOpdId: string;
  readonly rejected: boolean;
  readonly opds: readonly { readonly id: string; readonly name: string }[];
}) {
  const [fullName, setFullName] = useState(initialName);
  const [opdId, setOpdId] = useState(initialOpdId);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [failure, submit, pending] = useActionState(submitRegistration, null);
  const nameRef = useRef<HTMLInputElement>(null);
  const opdRef = useRef<HTMLSelectElement>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const found = validateRegistration({ fullName, opdId }, opds.map((opd) => opd.id)).errors;
    setErrors(found);
    if (found.fullName) nameRef.current?.focus();
    else if (found.opdId) opdRef.current?.focus();
    else startTransition(() => submit({ fullName, opdId }));
  }

  return (
    <AuthScreen
      mirrored
      record={
        <AccountRecord
          fullName={fullName.trim()}
          email={email}
          opdName={opds.find((opd) => opd.id === opdId)?.name ?? ""}
          status={rejected ? "Perlu diperbaiki" : "Belum dikirim"}
        />
      }
    >
      <AuthTitle>{rejected ? "Perbaiki datamu" : "Lengkapi datamu"}</AuthTitle>
      <p className="au-lead">
        {rejected
          ? "Admin belum bisa menyetujui pendaftaranmu. Periksa nama dan OPD-mu, lalu kirim lagi. Progres belajarmu tetap tersimpan."
          : "Admin memakai nama dan OPD ini untuk memeriksa pendaftaranmu."}
      </p>

      <form className="au-fields" onSubmit={handleSubmit} noValidate>
        <div className="au-field">
          <label htmlFor="fullName">Nama lengkap</label>
          <input
            ref={nameRef}
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            maxLength={FULL_NAME_MAX}
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              setErrors((current) => ({ ...current, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
          />
          {errors.fullName ? (
            <p className="au-error" id="fullName-error" role="alert">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div className="au-field">
          <label htmlFor="opdId">OPD tempat bertugas</label>
          <select
            ref={opdRef}
            id="opdId"
            name="opdId"
            value={opdId}
            onChange={(event) => {
              setOpdId(event.target.value);
              setErrors((current) => ({ ...current, opdId: undefined }));
            }}
            aria-invalid={Boolean(errors.opdId)}
            aria-describedby={errors.opdId ? "opdId-error" : undefined}
          >
            <option value="" disabled>
              Pilih OPD
            </option>
            {opds.map((opd) => (
              <option key={opd.id} value={opd.id}>
                {shortOpdName(opd.name)}
              </option>
            ))}
          </select>
          {errors.opdId ? (
            <p className="au-error" id="opdId-error" role="alert">
              {errors.opdId}
            </p>
          ) : null}
        </div>

        {failure && !pending ? (
          <p className="au-alert" role="alert">
            {failure}
          </p>
        ) : null}

        <button type="submit" className="ps-btn au-btn" aria-disabled={pending}>
          {pending ? <Spinner /> : null}
          <span aria-live="polite">{pending ? "Mengirim…" : "Kirim pendaftaran"}</span>
        </button>
      </form>

      <form className="au-switch" action={signInWithGoogle.bind(null, "/daftar")}>
        Bukan akun Google-mu?{" "}
        <button type="submit" className="au-link">
          Ganti akun
        </button>
      </form>

      <p className="au-switch">
        Data yang kami simpan dijelaskan di{" "}
        <Link className="au-link" href="/privasi" target="_blank">
          Kebijakan Privasi
        </Link>
      </p>
    </AuthScreen>
  );
}

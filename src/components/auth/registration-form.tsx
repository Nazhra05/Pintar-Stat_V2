"use client";

import Link from "next/link";
import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { submitRegistration } from "@/app/daftar/actions";
import { signInWithGoogle } from "@/app/masuk/actions";
import { shortOpdName } from "@/components/shell/nav-items";
import {
  FULL_NAME_MAX,
  validateRegistration,
  type OpdKind,
  type RegistrationErrors,
} from "@/domain/account/registration";
import { AccountRecord } from "./account-record";
import { AuthScreen } from "./auth-screen";
import { AuthTitle } from "./auth-title";
import { Spinner } from "./spinner";

const ORIGINS: readonly { readonly kind: OpdKind; readonly label: string }[] = [
  { kind: "opd", label: "Agen OPD" },
  { kind: "bps", label: "BPS" },
  { kind: "umum", label: "Umum" },
];

export function RegistrationForm({
  email,
  initialName,
  initialOpdId,
  reason,
  opds,
}: {
  readonly email: string;
  readonly initialName: string;
  readonly initialOpdId: string;
  /** `public`: an account of the public that belongs to an OPD or BPS after all. */
  readonly reason: "new" | "rejected" | "public";
  readonly opds: readonly { readonly id: string; readonly name: string; readonly kind: OpdKind }[];
}) {
  const [fullName, setFullName] = useState(initialName);
  const [opdId, setOpdId] = useState(initialOpdId);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [failure, submit, pending] = useActionState(submitRegistration, null);
  // BPS and the public are one row each, so choosing them is choosing that row
  const kind = opds.find((opd) => opd.id === opdId)?.kind ?? "opd";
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
          status={reason === "rejected" ? "Perlu diperbaiki" : "Belum dikirim"}
        />
      }
    >
      <AuthTitle>{reason === "rejected" ? "Perbaiki datamu" : reason === "public" ? "Ubah pendaftaranmu" : "Lengkapi datamu"}</AuthTitle>
      <p className="au-lead">
        {reason === "rejected"
          ? "Admin belum bisa menyetujui pendaftaranmu. Periksa nama dan instansimu, lalu kirim lagi. Progres belajarmu tetap tersimpan."
          : reason === "public"
            ? "Untuk agen OPD dan pegawai BPS yang tadinya mendaftar sebagai umum. Admin akan memeriksa datamu. Sambil menunggu, kamu tetap bisa belajar dan progresmu tersimpan."
            : kind === "umum"
              ? "Akun umum langsung aktif, tanpa menunggu admin."
              : "Admin memakai nama dan instansimu untuk memeriksa pendaftaranmu."}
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

        <fieldset className="au-origin">
          <legend>Mendaftar sebagai</legend>
          {ORIGINS.filter((origin) => reason !== "public" || origin.kind !== "umum").map((origin) => (
            <label key={origin.kind}>
              <input
                type="radio"
                name="kind"
                checked={kind === origin.kind}
                onChange={() => {
                  setOpdId(origin.kind === "opd" ? "" : (opds.find((opd) => opd.kind === origin.kind)?.id ?? ""));
                  setErrors((current) => ({ ...current, opdId: undefined }));
                }}
              />
              {origin.label}
            </label>
          ))}
        </fieldset>

        {kind === "umum" ? (
          <p className="au-origin-note">
            Bagian “Kerjaku sebagai Agen” bercerita tentang pekerjaan di OPD. Kamu tetap bisa mengikutinya.
          </p>
        ) : null}

        {kind === "opd" ? (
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
              {opds.filter((opd) => opd.kind === "opd").map((opd) => (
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
        ) : null}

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

      {reason === "public" ? (
        <p className="au-switch">
          <Link className="au-link" href="/profil">
            Batal, tetap memakai akun umum
          </Link>
        </p>
      ) : null}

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

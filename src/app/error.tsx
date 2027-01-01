"use client";

import { useState } from "react";
import "./error.css";

/** Shown when a page cannot be opened, mostly because the connection dropped while its code was on the way. */
export default function PageError() {
  const [status, setStatus] = useState("");

  // Only a reload fetches the missing code again. Without a connection it would open the landing page, so that is asked first.
  const retry = async () => {
    setStatus("Memeriksa koneksi...");
    try {
      await fetch("/manifest.webmanifest", { method: "HEAD", cache: "no-store" });
    } catch {
      setStatus("Koneksimu belum kembali. Tunggu sebentar, lalu coba lagi.");
      return;
    }
    location.reload();
  };

  return (
    <main className="screen er-screen">
      <div role="alert">
        <h1>Halaman ini belum bisa dibuka</h1>
        <p>Koneksi internetmu mungkin terputus. Periksa dulu, lalu tekan Coba lagi. Progres yang sudah tersimpan tetap aman.</p>
      </div>
      <button type="button" className="ps-btn" onClick={retry}>
        Coba lagi
      </button>
      <p className="er-status" role="status">
        {status}
      </p>
    </main>
  );
}

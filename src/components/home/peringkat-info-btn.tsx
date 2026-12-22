"use client";

import { useState } from "react";
import { DetailSheet } from "./detail-sheet";

export function PeringkatInfoBtn() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="bd-ghost-btn"
        onClick={() => setOpen(true)}
        aria-label="Cara hitung peringkat"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <span>Cara hitung</span>
      </button>

      <DetailSheet
        open={open}
        onClose={() => setOpen(false)}
        eyebrow="Metodologi Sementara"
        title="Cara hitung peringkat"
        footer={
          <button type="button" className="bd-btn ds-footer-cta" onClick={() => setOpen(false)}>
            Mengerti
          </button>
        }
      >
        <p className="ds-copy">
          Skor OPD dihitung dari total Langkah yang diselesaikan agen pada bulan berjalan dibagi jumlah agen terdaftar di OPD tersebut.
        </p>
        <p className="ds-note">
          Peringkat direset setiap awal bulan sebagai pemicu belajar bersama, bukan penilaian kinerja individu.
        </p>
      </DetailSheet>
    </>
  );
}

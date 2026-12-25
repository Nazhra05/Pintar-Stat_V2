"use client";

import { useState } from "react";
import { DetailSheet } from "./detail-sheet";

export function PeringkatInfoBtn() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="bd-text-btn" onClick={() => setOpen(true)} aria-label="Cara hitung peringkat">
        Cara hitung
      </button>

      <DetailSheet open={open} onClose={() => setOpen(false)} title="Cara hitung peringkat">
        <p className="ds-copy">
          Skor OPD adalah jumlah Langkah yang diselesaikan semua agennya bulan ini, dibagi jumlah agennya. Kalau skornya
          sama, OPD yang lebih dulu mencapainya berada di atas.
        </p>
        <p className="ds-copy">
          Setiap awal bulan semua OPD mulai lagi dari nol. Peringkat ini untuk belajar bersama, bukan penilaian kinerja
          orang.
        </p>
      </DetailSheet>
    </>
  );
}

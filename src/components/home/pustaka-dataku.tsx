import Link from "next/link";
import { EditorialIllustration } from "@/components/icons/class-illustration";
import { shortOpdName } from "@/components/shell/nav-items";
import { DEFAULT_DATAKU, type DatakuState } from "@/domain/learning/dataku-store";
import { kelasHref } from "@/domain/learning/kelas-meta";

/** The dataset of the learner as one sheet: what is written, and where the rest is filled in. */
export function PustakaDataku({
  dataku,
  kelasNames,
}: {
  readonly dataku: DatakuState | null;
  readonly kelasNames: Readonly<Record<number, string>>;
}) {
  const { name, producer, schedule, daftarDataFilled, standarData, metadataVariabel, qualityCheck } = dataku ?? DEFAULT_DATAKU;

  const { namaVariabel, referensiWaktu, tipeData, aturanValidasi, aksesUmum } = metadataVariabel;
  const metadata = [namaVariabel, referensiWaktu, tipeData, aturanValidasi, aksesUmum && `Akses Umum: ${aksesUmum}`]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");

  const checks = [
    ["perbandingan dengan tahun lalu", qualityCheck.akurasiChecked],
    ["kecamatan yang belum masuk", qualityCheck.kelengkapanChecked],
    ["kolom nama dan NIK", qualityCheck.kerahasiaanChecked],
    ["format berkas", qualityCheck.formatTerbukaChecked],
  ] as const;
  const passed = checks.filter(([, done]) => done).map(([check]) => check);
  const open = checks.filter(([, done]) => !done).map(([check]) => check);
  // The app never looked at the data itself, so this says whose judgement it is
  const quality =
    passed.length > 0
      ? `Menurut pemeriksaanmu, sudah lolos: ${passed.join(", ")}. ${open.length > 0 ? `Masih terbuka: ${open.join(", ")}.` : "Tidak ada yang masih terbuka."}`
      : "";

  /** What stands on the sheet, and the Kelas in which it is filled in. */
  const rows: readonly (readonly [string, string, number])[] = [
    ["Produsen", shortOpdName(producer), 4],
    ["Jadwal", schedule, 4],
    ["Konsep", standarData.konsep, 5],
    ["Definisi", standarData.definisi, 5],
    ["Klasifikasi", standarData.klasifikasi, 5],
    ["Ukuran dan satuan", [standarData.ukuran, standarData.satuan].filter(Boolean).join(", "), 5],
    ["Metadata variabel", metadata, 6],
    ["Pemeriksaan mutu", quality, 7],
  ];

  if (!daftarDataFilled && rows.every(([, text, kelas]) => kelas === 4 || !text.trim())) {
    return (
      <div className="bd-empty-open">
        <EditorialIllustration name="pustaka-dataku" size={144} />
        <h2 className="bd-section-title">Belum ada Dataku tersimpan</h2>
        <p className="bd-muted-sm">Pilih data kantormu di “{kelasNames[4]}”, lalu isinya muncul di sini.</p>
        <Link className="bd-btn" href={kelasHref(4)}>
          Buka Kelasnya
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="bd-panel bd-sheet">
        <header>
          <h2>{name}</h2>
          <EditorialIllustration name="pustaka-dataku" size={92} />
        </header>
        <dl>
          {rows.map(([label, text, kelas]) => (
            <div key={label}>
              <dt>{label}</dt>
              {text.trim() ? (
                <dd>{text}</dd>
              ) : (
                <dd className="bd-sheet-open">
                  Belum diisi. <Link href={kelasHref(kelas)}>Isi di “{kelasNames[kelas]}”</Link>
                </dd>
              )}
            </div>
          ))}
        </dl>
      </section>
      <p className="bd-foot">Mau mengubah isinya? Ulangi Langkahnya di Belajar.</p>
    </>
  );
}

import { describe, expect, it } from "vitest";
import {
  BANSOS,
  checkBansosCount,
  checkRecapEntry,
  checkRecapTotal,
  methodFeedback,
  NEEDS,
  PREDICT_RECAP,
  RECAP_EXPECTED,
  recapEntryFeedback,
  RECAP_TOTAL_WRONG,
  SORT_CARDS,
  sortFeedback,
  kasus02Reveal,
} from "@/domain/learning/kelas-0";

describe("Langkah 0.1: data or statistik", () => {
  it("sorts seven cards, with a raw card holding numbers and a summary holding none", () => {
    expect(SORT_CARDS.map((c) => c.tray)).toEqual(["mentah", "olah", "mentah", "olah", "mentah", "olah", "mentah"]);
    const barChart = SORT_CARDS[3];
    expect(barChart.text).toBe("Grafik kunjungan Puskesmas Sangir per kecamatan bulan ini");
    // The chart card is drawn as bars only; its labels carry no digits.
    expect(barChart.preview).toEqual([]);
    expect(barChart.chart?.map((b) => b.label).join(" ")).not.toMatch(/\d/);
    const weights = SORT_CARDS[4];
    expect(weights.text).toBe("Berat badan balita di posyandu");
    expect(weights.tray).toBe("mentah");
    expect(weights.preview).toHaveLength(6);
  });

  it("ends with the school transfer card, sorted like the other raw cards", () => {
    const transfer = SORT_CARDS[6];
    expect(transfer.text).toBe("Daftar nilai ujian 30 siswa kelas 6");
    expect(transfer.preview).toHaveLength(6);
    expect(sortFeedback(6, "mentah")).toBeNull();
    expect(sortFeedback(6, "olah")).toBe("Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas.");
  });

  it("accepts the right tray and explains a wrong one", () => {
    expect(sortFeedback(0, "mentah")).toBeNull();
    expect(sortFeedback(1, "olah")).toBeNull();
    expect(sortFeedback(0, "olah")).toBe("Ini masih catatan satu per satu. Belum ada yang dihitung atau diringkas.");
    expect(sortFeedback(1, "mentah")).toBe("Ini sudah satu angka ringkas. Catatan aslinya sudah dihitung.");
  });
});

describe("Langkah 0.2: count rows per kecamatan by eye", () => {
  it("expects the counts of the register", () => {
    expect(RECAP_EXPECTED).toEqual([5, 1, 1, 1]);
  });

  it("accepts typed whole numbers only", () => {
    expect(checkRecapEntry(0, " 5 ")).toEqual({ value: 5, ok: true });
    expect(checkRecapEntry(1, "2")).toEqual({ value: 2, ok: false });
    expect(checkRecapEntry(0, '=COUNTIF(C2:C9;"Sangir")')).toEqual({ value: null, ok: false });
    expect(checkRecapEntry(1, "satu")).toEqual({ value: null, ok: false });
  });

  it("states the consequence of a wrong count", () => {
    expect(recapEntryFeedback(1)).toBe(
      "Belum pas. Kalau angka ini salah, kepala Puskesmas salah membaca dari kecamatan mana pasien paling banyak. Hitung lagi pasien dari Sangir Jujuan.",
    );
  });

  it("accepts a total equal to the number of rows and states the consequence otherwise", () => {
    expect(checkRecapTotal("8")).toEqual({ value: 8, ok: true });
    expect(checkRecapTotal("7")).toEqual({ value: 7, ok: false });
    expect(RECAP_TOTAL_WRONG).toBe(
      "Belum pas. Kalau totalnya salah, rekap tidak cocok dengan isi buku. Jumlahkan lagi angka di rekap.",
    );
  });

  it("predicts the recap stays four rows", () => {
    expect(PREDICT_RECAP.question).toBe("Sebulan nanti bukunya 412 baris. Rekapnya jadi berapa baris?");
    expect(PREDICT_RECAP.choices).toEqual(["Tetap 4 baris", "412 baris"]);
    expect(PREDICT_RECAP.answer).toBe("Tetap 4 baris");
    expect(PREDICT_RECAP.wrong).toBe("Rekap tetap satu baris per kecamatan. Yang bertambah hanya angkanya.");
  });

  it("counts the bansos recipients from Sangir on the transfer list", () => {
    expect(BANSOS).toHaveLength(5);
    expect(checkBansosCount("3")).toEqual({ value: 3, ok: true });
    expect(checkBansosCount("2").ok).toBe(false);
  });
});

describe("Langkah 0.3: choose the method for a need", () => {
  it("has four needs: census, survey, then two from records", () => {
    expect(NEEDS.map((n) => n.method)).toEqual(["A", "B", "C", "C"]);
    expect(NEEDS[3].text).toBe("Dinas Pertanian butuh luas tanam bulan ini. Setiap penyuluh sudah mengirim laporan bulanan.");
  });

  it("accepts the right method for each need", () => {
    NEEDS.forEach((need, i) => expect(methodFeedback(i, need.method)).toBeNull());
  });

  it("explains every wrong method", () => {
    NEEDS.forEach((need, i) => {
      for (const m of ["A", "B", "C"] as const) {
        if (m !== need.method) expect(methodFeedback(i, m)).toEqual(expect.any(String));
      }
    });
    expect(methodFeedback(0, "B")).toBe("Hanya sebagian yang ditanya, padahal tidak boleh ada yang terlewat.");
    expect(methodFeedback(0, "C")).toBe("BPS butuh data langsung dari tiap rumah tangga, bukan dari catatan yang sudah ada.");
    expect(methodFeedback(1, "A")).toBe("Ribuan ibu balita tidak terjangkau semua dalam seminggu.");
    expect(methodFeedback(1, "C")).toBe("Kebiasaan cuci tangan tidak tercatat di laporan mana pun. Harus ada yang ditanya.");
    expect(methodFeedback(2, "A")).toBe("Tidak perlu mendatangi siapa pun. Laporan bidan desa sudah memuat setiap ibu hamil.");
    expect(methodFeedback(2, "B")).toBe("Tidak perlu mendatangi siapa pun. Laporan bidan desa sudah memuat setiap ibu hamil.");
    expect(methodFeedback(3, "A")).toBe("Tidak perlu mendatangi siapa pun. Laporan penyuluh sudah memuat luas tanam.");
    expect(methodFeedback(3, "B")).toBe("Tidak perlu mendatangi siapa pun. Laporan penyuluh sudah memuat luas tanam.");
  });
});

describe("Langkah 0.2 Kasus prediction", () => {
  it("confirms a right guess with the recap number", () => {
    expect(kasus02Reveal("Sangir")).toBe("Tebakanmu Sangir, dan rekapmu membuktikannya: 5 pasien.");
  });

  it("corrects a wrong guess with the kecamatan the recap shows", () => {
    expect(kasus02Reveal("Sangir Jujuan")).toBe("Tebakanmu Sangir Jujuan. Rekapmu menunjukkan Sangir paling banyak: 5 pasien.");
  });
});

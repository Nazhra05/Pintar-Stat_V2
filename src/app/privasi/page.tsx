import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./privasi.css";

export const metadata: Metadata = { title: "Kebijakan Privasi | PINTAR-STAT" };

export default function PrivasiPage() {
  return (
    <div className="screen pv-screen">
      <header>
        <Link className="topbar-brand" href="/" aria-label="Halaman utama PINTAR-STAT">
          <Image
            className="topbar-brand-logo"
            src="/brand/pintar-stat-logo.png"
            alt=""
            width={398}
            height={120}
            loading="eager"
            unoptimized
          />
        </Link>
      </header>

      <main>
        <h1>Kebijakan Privasi</h1>
        <p>
          PINTAR-STAT adalah aplikasi belajar statistik untuk agen statistik OPD di Kabupaten Solok
          Selatan. Rekan BPS dan umum juga boleh mendaftar. Pengelolanya BPS Kabupaten Solok Selatan. Halaman ini menjelaskan data apa yang
          disimpan aplikasi, untuk apa, dan siapa yang bisa melihatnya. Berlaku sejak 28 Desember
          2026.
        </p>

        <h2>Data dari akun Google</h2>
        <p>
          Kamu masuk dengan akun Google. Google mengirim nama, alamat email, dan tautan foto profilmu
          ke aplikasi. Kami tidak pernah menerima kata sandimu, dan tidak meminta akses ke Gmail,
          Drive, atau layanan Google lain.
        </p>
        <ul>
          <li>Alamat email disimpan di server untuk mengenali akunmu setiap kali kamu masuk.</li>
          <li>Nama dari Google hanya dipakai untuk mengisi awal kolom nama saat kamu mendaftar.</li>
          <li>Foto profil tidak ditampilkan dan tidak disimpan di server.</li>
        </ul>

        <h2>Data yang disimpan di server</h2>
        <ul>
          <li>Nama lengkap dan pilihanmu saat mendaftar (nama OPD, BPS, atau umum), serta alamat emailmu.</li>
          <li>
            Status pendaftaranmu: menunggu, disetujui, atau ditolak. Kalau kamu minta pindah, tempatmu yang lama
            tersimpan sampai admin menyetujuinya.
          </li>
          <li>Langkah yang sudah kamu selesaikan dan waktunya. Jawabanmu tidak disimpan, kecuali Dataku.</li>
          <li>Dataku, yaitu isian latihanmu tentang satu dataset OPD.</li>
        </ul>
        <p>
          Data ini dipakai untuk memeriksa pendaftaran, menampilkan progres belajar dan Datakumu, dan
          menghitung peringkat OPD. Akun BPS dan umum tidak masuk hitungan peringkat. Aplikasi ini tidak memuat iklan atau pelacak dari pihak lain.
        </p>

        <h2>Data yang tetap di perambanmu</h2>
        <ul>
          <li>Posisi terakhirmu di dalam sebuah Langkah.</li>
          <li>Halaman yang pernah kamu buka, supaya bisa dibaca tanpa internet.</li>
          <li>Cookie masuk yang terenkripsi, berisi nama, email, dan tautan foto dari Google.</li>
        </ul>
        <p>
          Saat kamu menekan Keluar, cookie masuk dan halaman tersimpan dihapus. Posisi Langkah tetap
          ada. Di komputer yang dipakai bersama, orang lain yang memakai peramban yang sama bisa
          mulai dari posisi itu.
        </p>

        <h2>Siapa yang bisa melihat</h2>
        <p>
          Nama, email, instansi, dan Datakumu hanya bisa dilihat oleh kamu dan pengelola aplikasi. Agen lain hanya
          melihat peringkat tingkat OPD, tanpa nama orang. Kami tidak menjual datamu dan tidak
          membagikannya ke pihak lain.
        </p>

        <h2>Berapa lama disimpan</h2>
        <p>
          Data akunmu tetap tersimpan selama aplikasi ini dipakai. Aplikasi belum punya tombol untuk
          menghapus akun sendiri. Untuk menghapus akunmu beserta progres belajar dan Datakunya, tulis ke kami dari
          alamat email yang kamu pakai mendaftar.
        </p>

        <h2>Hubungi kami</h2>
        <p>
          Ada pertanyaan tentang datamu? Tulis ke{" "}
          <a href="mailto:bps13100@gmail.com">bps13100@gmail.com</a> atau WhatsApp{" "}
          <a href="https://wa.me/6282180001310">+62 821-8000-1310</a>.
        </p>
      </main>
    </div>
  );
}

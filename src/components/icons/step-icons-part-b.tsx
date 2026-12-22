import type { ReactNode } from "react";

// Rich 3-layer multi-color Editorial Flat-Vector 2.5D Langkah illustrations (Part B: Kelas 4-8 + Fallback).
// viewBox 0 0 128 128, safe margin 8..120.
// Strictly transparent background, zero gradients/filters/blur shadows.
// Kelas palettes:
//   4: Indigo #5869E8 (+ Cyan #62D3E8, Teal #36B9A0, Yellow #FFC857)
//   5: Warm Yellow #FFC857 (+ Violet #6758E8, Sky #009FE3, Teal #36B9A0)
//   6: Cyan #22B8CF (+ Sky #009FE3, Indigo #5869E8, Teal #36B9A0, Yellow #FFC857, Coral #FF7970)
//   7: Plum #A855F7 (+ Sky #009FE3, Teal #36B9A0, Yellow #FFC857, Coral #FF7970)
//   8: Cobalt #2563EB (+ Sky #009FE3, Teal #36B9A0, Yellow #FFC857, Indigo #5869E8, Coral #FF7970)

export const STEP_ICONS_PART_B: Record<
  | "4.1"
  | "4.2"
  | "4.3"
  | "4.4"
  | "5.1"
  | "5.2"
  | "5.3"
  | "5.4"
  | "6.1"
  | "6.2"
  | "6.3"
  | "7.1"
  | "7.2"
  | "7.3"
  | "7.4"
  | "8.1"
  | "8.2"
  | "8.3"
  | "8.4",
  () => ReactNode
> = {
  // 4.1 Dari mejamu ke portal (Indigo primary)
  "4.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EDF0FE" />
      <path d="M22 86C46 64 76 64 100 80" fill="none" stroke="#0E1A2B" strokeWidth="2.8" strokeDasharray="6 5" strokeLinecap="round" />
      <g>
        <rect x="19" y="68" width="32" height="32" rx="7" fill="#0E1A2B" />
        <rect x="13" y="62" width="32" height="32" rx="7" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M21 73h16M21 82h11" stroke="#4A5B70" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <g>
        <circle cx="99" cy="81" r="21" fill="#0E1A2B" />
        <circle cx="93" cy="75" r="21" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <ellipse cx="93" cy="75" rx="9.5" ry="21" fill="none" stroke="#0E1A2B" strokeWidth="2.6" />
        <line x1="72" y1="75" x2="114" y2="75" stroke="#0E1A2B" strokeWidth="2.6" />
      </g>
      <g transform="rotate(-6 64 38)">
        <rect x="49" y="25" width="37" height="30" rx="7" fill="#0E1A2B" />
        <rect x="43" y="19" width="37" height="30" rx="7" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M52 34h17" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
      </g>
      <circle cx="88" cy="27" r="10.5" fill="#0E1A2B" transform="translate(2.5,2.5)" />
      <circle cx="88" cy="27" r="10.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
      <path d="m83 27 3.4 3.4 6.6-7" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="30" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 4.2 Kalender setahun
  "4.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EDF0FE" />
      <g transform="rotate(-5 64 68)">
        <rect x="27" y="34" width="84" height="72" rx="11" fill="#0E1A2B" />
        <rect x="20" y="27" width="84" height="72" rx="11" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="20" y="27" width="84" height="20" rx="9" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="37" y="14" width="9" height="19" rx="4.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="78" y="14" width="9" height="19" rx="4.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="31" y="57" width="28" height="14" rx="4" fill="#5869E8" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="66" y="57" width="26" height="14" rx="4" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="31" y="77" width="28" height="14" rx="4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="66" y="77" width="26" height="14" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.4" />
      </g>
      <circle cx="105" cy="25" r="7" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
    </g>
  ),

  // 4.3 Pilih Dataku
  "4.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EDF0FE" />
      <g transform="rotate(-7 50 88)">
        <rect x="23" y="72" width="66" height="35" rx="8" fill="#0E1A2B" />
        <rect x="18" y="67" width="66" height="35" rx="8" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M28 80h36M28 90h25" stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="rotate(3 68 58)">
        <path d="M34 34h26l8 8h39v44H34V34Z" fill="#0E1A2B" />
        <path d="M28 28h26l8 8h39a6 6 0 0 1 6 6v31a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V28Z" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M39 53h48M39 65h31" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
      </g>
      <circle cx="101" cy="28" r="14" fill="#0E1A2B" transform="translate(2.5,2.5)" />
      <circle cx="101" cy="28" r="14" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
      <path d="M101 19.5l2.5 5 5.4.8-3.9 3.8.9 5.4-4.9-2.6-4.9 2.6.9-5.4-3.9-3.8 5.4-.8 2.5-5Z" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),

  // 4.4 Isi satu baris Daftar Data
  "4.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EDF0FE" />
      <g transform="rotate(-6 62 72)">
        <rect x="20" y="53" width="92" height="40" rx="8" fill="#0E1A2B" />
        <rect x="13" y="46" width="92" height="40" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="13" y="46" width="31" height="40" rx="7" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="74" y="46" width="31" height="40" rx="7" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M21 66h15" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M51 66h15" stroke="#62D3E8" strokeWidth="4.5" strokeLinecap="round" />
        <path d="m83 66 4.2 4.2 8-8.4" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(34 92 34)">
        <rect x="85" y="13" width="16" height="42" rx="4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="85" y="13" width="16" height="9" rx="3" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <polygon points="85,55 101,55 93,69" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <circle cx="24" cy="28" r="5" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 5.1 Definisi mengubah angka (Warm Yellow primary)
  "5.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF8E6" />
      <g>
        <rect x="29" y="25" width="76" height="32" rx="16" fill="#0E1A2B" />
        <rect x="23" y="19" width="76" height="32" rx="16" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="80" cy="35" r="11" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
      </g>
      <g transform="rotate(-5 39 86)">
        <rect x="21" y="68" width="42" height="40" rx="8" fill="#0E1A2B" />
        <rect x="15" y="62" width="42" height="40" rx="8" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="24" y="83" width="24" height="9" rx="3" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2" />
      </g>
      <g transform="rotate(5 90 82)">
        <rect x="70" y="63" width="42" height="44" rx="8" fill="#0E1A2B" />
        <rect x="64" y="57" width="42" height="44" rx="8" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="73" y="71" width="24" height="20" rx="3.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.2" />
      </g>
      <circle cx="109" cy="21" r="5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 5.2 Kelompok mengubah cerita
  "5.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF8E6" />
      <g>
        <rect x="22" y="55" width="16" height="51" rx="4" fill="#0E1A2B" />
        <rect x="16" y="49" width="16" height="51" rx="4" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="44" y="71" width="16" height="35" rx="4" fill="#0E1A2B" />
        <rect x="38" y="65" width="16" height="35" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
      </g>
      <line x1="65" y1="20" x2="65" y2="108" stroke="#0E1A2B" strokeWidth="3.8" strokeDasharray="7.5 6" strokeLinecap="round" />
      <g>
        <rect x="81" y="36" width="17" height="70" rx="4" fill="#0E1A2B" />
        <rect x="75" y="30" width="17" height="70" rx="4" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="102" y="58" width="14" height="48" rx="4" fill="#0E1A2B" />
        <rect x="96" y="52" width="14" height="48" rx="4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
      </g>
      <path d="M12 102h104" stroke="#0E1A2B" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="34" cy="28" r="6.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.6" />
    </g>
  ),

  // 5.3 Kartu Standar Data Dataku
  "5.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF8E6" />
      <g transform="rotate(-4 62 64)">
        <rect x="30" y="22" width="72" height="88" rx="11" fill="#0E1A2B" />
        <rect x="23" y="15" width="72" height="88" rx="11" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="35" y="30" width="44" height="8.5" rx="4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="35" y="45" width="36" height="8.5" rx="4" fill="#6758E8" />
        <rect x="35" y="60" width="48" height="8.5" rx="4" fill="#009FE3" />
        <rect x="35" y="75" width="29" height="8.5" rx="4" fill="#36B9A0" />
        <rect x="35" y="90" width="38" height="8.5" rx="4" fill="#FF7970" />
      </g>
      <circle cx="96" cy="91" r="16" fill="#0E1A2B" transform="translate(3,3)" />
      <circle cx="96" cy="91" r="16" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
      <path d="m89 91 4.8 4.8 9-9.8" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="104" cy="24" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 5.4 Menggabung dengan kode
  "5.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF8E6" />
      <g transform="rotate(-6 32 66)">
        <rect x="19" y="38" width="37" height="58" rx="8" fill="#0E1A2B" />
        <rect x="13" y="32" width="37" height="58" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="13" y="32" width="37" height="16" rx="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M21 61h20M21 73h15" stroke="#4A5B70" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <g transform="rotate(6 96 66)">
        <rect x="81" y="38" width="37" height="58" rx="8" fill="#0E1A2B" />
        <rect x="75" y="32" width="37" height="58" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="75" y="32" width="37" height="16" rx="6" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M83 61h20M83 73h15" stroke="#4A5B70" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <rect x="49" y="51" width="37" height="32" rx="8" fill="#0E1A2B" />
      <rect x="43" y="45" width="37" height="32" rx="8" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
      <path d="M58 53l-2.4 16M68 53l-2.4 16M52.5 58h18M51.5 64.5h18" stroke="#0E1A2B" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="64" cy="24" r="6.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.6" />
    </g>
  ),

  // 6.1 Tabel tanpa keterangan (Cyan primary)
  "6.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#ECFAFD" />
      <g transform="rotate(-7 52 62)">
        <rect x="26" y="29" width="60" height="72" rx="9" fill="#0E1A2B" />
        <rect x="20" y="23" width="60" height="72" rx="9" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="20" y="23" width="60" height="17" rx="7" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M20 58h60M20 76h60M44 40v55" stroke="#DCE5EE" strokeWidth="2.6" />
        <rect x="26" y="46" width="12" height="6" rx="2.5" fill="#4A5B70" />
        <rect x="50" y="46" width="22" height="6" rx="2.5" fill="#DCE5EE" />
        <rect x="26" y="64" width="12" height="6" rx="2.5" fill="#4A5B70" />
        <rect x="50" y="64" width="18" height="6" rx="2.5" fill="#DCE5EE" />
        <rect x="26" y="82" width="12" height="6" rx="2.5" fill="#4A5B70" />
      </g>
      <g transform="rotate(-11 33 23)">
        <rect x="17" y="18" width="38" height="15" rx="4.5" fill="#0E1A2B" />
        <rect x="13" y="14" width="38" height="15" rx="4.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M21 21.5h20" stroke="#0E1A2B" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <circle cx="80" cy="30" r="13" fill="#0E1A2B" transform="translate(2.5,2.5)" />
      <circle cx="80" cy="30" r="13" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
      <path d="M76.5 26.5c0-2.2 1.7-3.6 3.7-3.6 2 0 3.5 1.2 3.5 3.1 0 1.6-1.1 2.5-2.5 3.2-.8.4-1.2.9-1.2 1.9" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="80" cy="36" r="1.9" fill="#FFFFFF" />
      <g>
        <path d="M98 86l13 13" stroke="#0E1A2B" strokeWidth="10" strokeLinecap="round" />
        <path d="M96 84l13 13" stroke="#22B8CF" strokeWidth="6" strokeLinecap="round" />
        <circle cx="85" cy="73" r="21" fill="#0E1A2B" />
        <circle cx="80" cy="68" r="21" fill="#22B8CF" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="80" cy="68" r="14.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.6" />
        <rect x="72" y="62" width="16" height="5" rx="2.5" fill="#36B9A0" />
        <rect x="72" y="70" width="11" height="5" rx="2.5" fill="#009FE3" />
        <path d="M70 60a12 12 0 0 1 11-5" fill="none" stroke="#009FE3" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <circle cx="19" cy="96" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 6.2 Tiga jenis keterangan
  "6.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#ECFAFD" />
      <g>
        <polygon points="22,87 64,104 64,114 22,97" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="64,104 106,87 106,97 64,114" fill="#0E1A2B" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="64,70 106,87 64,104 22,87" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M46 87l18 7 18-7" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
      </g>
      <g>
        <polygon points="27,64 64,79 64,89 27,74" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="64,79 101,64 101,74 64,89" fill="#0E1A2B" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="64,49 101,64 64,79 27,64" fill="#22B8CF" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="52" cy="64" r="3" fill="#FFFFFF" />
        <circle cx="64" cy="64" r="3" fill="#FFC857" />
        <circle cx="76" cy="64" r="3" fill="#FFFFFF" />
      </g>
      <g>
        <polygon points="35,43 64,55 64,63 35,51" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="64,55 93,43 93,51 64,63" fill="#0E1A2B" stroke="#0E1A2B" strokeWidth="2.8" strokeLinejoin="round" />
        <polygon points="64,31 93,43 64,55 35,43" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <g>
        <circle cx="66.5" cy="30.5" r="16" fill="#0E1A2B" />
        <circle cx="64" cy="28" r="16" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M53.5 31a10.5 10.5 0 0 1 10.5-10.5" fill="none" stroke="#36B9A0" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M64 20.5a10.5 10.5 0 0 1 10.5 10.5" fill="none" stroke="#FF7970" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M64 31l7-8" stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="64" cy="31" r="3.4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2" />
      </g>
      <circle cx="20" cy="41" r="5.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.4" />
      <polygon points="106,24 108.5,29.5 114,32 108.5,34.5 106,40 103.5,34.5 98,32 103.5,29.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),

  // 6.3 Metadata variabel Dataku
  "6.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#ECFAFD" />
      <g transform="rotate(-10 54 64)">
        <rect x="20" y="25" width="70" height="82" rx="10" fill="#0E1A2B" />
        <rect x="15" y="20" width="70" height="82" rx="10" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
      </g>
      <g transform="rotate(-2 61 62)">
        <rect x="28" y="22" width="72" height="86" rx="11" fill="#0E1A2B" />
        <rect x="22" y="16" width="72" height="86" rx="11" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="22" y="16" width="72" height="21" rx="9" fill="#22B8CF" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M33 26.5h28" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="81" cy="26.5" r="3.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
        <path d="M32 58h52M32 74h52M32 90h38" stroke="#DCE5EE" strokeWidth="2" />
        <rect x="33" y="45" width="8" height="8" rx="2.5" fill="#5869E8" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="46" y="45.5" width="38" height="7" rx="3.5" fill="#22B8CF" />
        <rect x="33" y="61" width="8" height="8" rx="2.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="46" y="61.5" width="31" height="7" rx="3.5" fill="#5869E8" />
        <rect x="33" y="77" width="8" height="8" rx="2.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="46" y="77.5" width="26" height="7" rx="3.5" fill="#009FE3" />
      </g>
      <g transform="rotate(24 91 26)">
        <circle cx="93.5" cy="24.5" r="10.5" fill="#0E1A2B" />
        <circle cx="91" cy="22" r="10.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="91" cy="19.5" r="3" fill="#0E1A2B" />
        <path d="M91 22.5v5.5" stroke="#0E1A2B" strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <circle cx="98" cy="91" r="15.5" fill="#0E1A2B" transform="translate(3,3)" />
      <circle cx="98" cy="91" r="15.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
      <path d="m91 91 4.6 4.6 8.8-9.4" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17" cy="87" r="5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 7.1 Wajar atau tidak (Plum primary)
  "7.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F6EEFF" />
      <g>
        <rect x="20" y="34" width="88" height="72" rx="11" fill="#0E1A2B" />
        <rect x="14" y="28" width="88" height="72" rx="11" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M24 52h68M24 68h68M24 84h68" stroke="#DCE5EE" strokeWidth="2.2" />
        <path d="M24 88h68" stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
        <path d="M29 76 50 67 69 63" fill="none" stroke="#009FE3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M69 63 86 36" fill="none" stroke="#FF7970" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
        <circle cx="29" cy="76" r="5.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.5" />
        <circle cx="50" cy="67" r="5.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.5" />
        <circle cx="69" cy="63" r="5.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.5" />
        <rect x="24" y="92" width="12" height="4" rx="2" fill="#009FE3" />
        <rect x="44" y="92" width="12" height="4" rx="2" fill="#36B9A0" />
        <rect x="64" y="92" width="12" height="4" rx="2" fill="#FFC857" />
      </g>
      <g>
        <path d="M102 52l12 12" stroke="#0E1A2B" strokeWidth="9.5" strokeLinecap="round" />
        <path d="M100 50l12 12" stroke="#A855F7" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="91" cy="39" r="22" fill="#0E1A2B" />
        <circle cx="87" cy="35" r="22" fill="#A855F7" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="87" cy="35" r="15.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.6" />
        <path d="M87 22v3M87 45v3M74 35h3M97 35h3" stroke="#A855F7" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="87" cy="35" r="8.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.6" />
        <path d="M87 30.2v5.4" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="87" cy="39.5" r="1.5" fill="#FFFFFF" />
      </g>
      <circle cx="23" cy="21" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 7.2 Ada yang hilang
  "7.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F6EEFF" />
      <g>
        <rect x="30" y="34" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="26" y="30" width="21" height="21" rx="5.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="56" y="30" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="52" y="26" width="21" height="21" rx="5.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="22" y="61" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="18" y="57" width="21" height="21" rx="5.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="48" y="57" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="44" y="53" width="21" height="21" rx="5.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="70" y="50" width="22" height="22" rx="5.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" strokeDasharray="4.5 3.5" />
        <rect x="36" y="86" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="32" y="82" width="21" height="21" rx="5.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="62" y="83" width="21" height="21" rx="5.5" fill="#0E1A2B" />
        <rect x="58" y="79" width="21" height="21" rx="5.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.8" />
      </g>
      <path d="M98 46c-1 8-6 12-12 13" fill="none" stroke="#0E1A2B" strokeWidth="2.8" strokeDasharray="4 3.5" strokeLinecap="round" />
      <polygon points="88,54 81,59.5 89,64" fill="#A855F7" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
      <g transform="rotate(12 99 30)">
        <rect x="92" y="22" width="22" height="22" rx="6" fill="#0E1A2B" />
        <rect x="87" y="17" width="22" height="22" rx="6" fill="#A855F7" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M98 23v10M93 28h10" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <circle cx="96" cy="84" r="6" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
      <circle cx="19" cy="28" r="4.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 7.3 Nama dan NIK tidak ikut terbit
  "7.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F6EEFF" />
      <g transform="rotate(-7 49 44)">
        <rect x="20" y="25" width="74" height="48" rx="9" fill="#0E1A2B" />
        <rect x="14" y="19" width="74" height="48" rx="9" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="14" y="19" width="74" height="12" rx="6" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="22" y="38" width="18" height="20" rx="4" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" />
        <circle cx="31" cy="45" r="3.8" fill="#FFFFFF" />
        <rect x="25" y="51" width="12" height="4.5" rx="2" fill="#0E1A2B" />
        <rect x="46" y="40" width="32" height="6.5" rx="3" fill="#0E1A2B" />
        <rect x="46" y="51" width="24" height="6.5" rx="3" fill="#0E1A2B" />
      </g>
      <g>
        <rect x="21" y="75" width="44" height="33" rx="8" fill="#0E1A2B" />
        <rect x="16" y="70" width="44" height="33" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="23" y="85" width="8" height="12" rx="2" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="34" y="78" width="8" height="19" rx="2" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <rect x="45" y="82" width="8" height="15" rx="2" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>
      <g>
        <path d="M87 38l24 8v19c0 17-10.5 29.5-24 36-13.5-6.5-24-19-24-36V46l24-8Z" fill="#0E1A2B" transform="translate(4,4)" />
        <path d="M87 38l24 8v19c0 17-10.5 29.5-24 36-13.5-6.5-24-19-24-36V46l24-8Z" fill="#A855F7" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M80 65v-5.5a7 7 0 0 1 14 0V65" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        <rect x="76" y="64" width="22" height="17" rx="4.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" />
        <circle cx="87" cy="72" r="2.6" fill="#0E1A2B" />
      </g>
      <circle cx="105" cy="24" r="5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 7.4 Format yang bisa dipakai
  "7.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F6EEFF" />
      <g transform="rotate(-11 38 54)">
        <rect x="20" y="25" width="46" height="58" rx="8" fill="#0E1A2B" />
        <rect x="15" y="20" width="46" height="58" rx="8" fill="#DCE5EE" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="15" y="20" width="46" height="15" rx="6" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M23 64l9-12 7 8 6-6 9 10H23Z" fill="#4A5B70" />
        <circle cx="46" cy="46" r="4" fill="#4A5B70" />
        <rect x="24" y="68" width="28" height="4.5" rx="2" fill="#4A5B70" />
      </g>
      <g transform="rotate(3 72 68)">
        <rect x="44" y="42" width="66" height="60" rx="10" fill="#0E1A2B" />
        <rect x="38" y="36" width="66" height="60" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="38" y="36" width="66" height="20" rx="8" fill="#A855F7" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="54" cy="49.5" r="1.9" fill="#FFFFFF" />
        <path d="M66 42.5c-1.1-1-2.5-1.3-3.7-.8-1.9.7-2.6 2.8-2.2 4.8.4 2.1 2 3.4 4.1 3 1-.2 1.8-.7 2.3-1.4" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M75.5 42.5c-.9-1-2.8-1.2-3.9-.4-1.1.8-1 2.2.2 2.8l2.5 1c1.3.5 1.5 2 .4 2.9-1.2.9-3.1.8-4.1-.4" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M80 41.8 83.5 49.5 87 41.8" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M38 71h66M38 84h66M62 56v40M83 56v40" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="44" y="61" width="12" height="5.5" rx="2.5" fill="#36B9A0" />
        <rect x="67" y="61" width="11" height="5.5" rx="2.5" fill="#009FE3" />
        <rect x="88" y="61" width="10" height="5.5" rx="2.5" fill="#FFC857" />
        <rect x="44" y="75" width="12" height="5.5" rx="2.5" fill="#009FE3" />
        <rect x="67" y="75" width="11" height="5.5" rx="2.5" fill="#36B9A0" />
        <rect x="88" y="75" width="10" height="5.5" rx="2.5" fill="#36B9A0" />
        <rect x="44" y="88" width="12" height="4.5" rx="2" fill="#36B9A0" />
      </g>
      <path d="M93 33 105 22M93 33 111 40" stroke="#0E1A2B" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="93" cy="33" r="6" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.5" />
      <circle cx="105" cy="22" r="7.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
      <circle cx="111" cy="40" r="5.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.5" />
      <circle cx="22" cy="96" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 8.1 Kirim paket Dataku (Cobalt primary)
  "8.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EFF6FF" />
      <path d="M26 58C36 22 80 20 94 52" fill="none" stroke="#0E1A2B" strokeWidth="2.8" strokeDasharray="6 5" strokeLinecap="round" />
      <polygon points="87,51 96,57 98,46" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.4" strokeLinejoin="round" />
      <g>
        <path d="M58 40l-6 14 9-3 4 7 4-17Z" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M74 40l6 14-9-3-4 7-4-17Z" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />
        <circle cx="68.5" cy="31.5" r="14" fill="#0E1A2B" />
        <circle cx="66" cy="29" r="14" fill="#2563EB" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="66" cy="29" r="9" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
        <path d="m62 29 2.8 2.8 5.2-5.6" fill="none" stroke="#0E1A2B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(-7 36 74)">
        <rect x="20" y="54" width="44" height="50" rx="8" fill="#0E1A2B" />
        <rect x="15" y="49" width="44" height="50" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="15" y="49" width="44" height="14" rx="6" fill="#2563EB" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="24" cy="56" r="2.2" fill="#FFFFFF" />
        <path d="M31 56h19" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="22" y="70" width="30" height="6" rx="3" fill="#009FE3" />
        <rect x="22" y="81" width="22" height="6" rx="3" fill="#36B9A0" />
        <rect x="35" y="88" width="19" height="8" rx="3" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2" />
      </g>
      <g>
        <circle cx="96" cy="85" r="20" fill="#0E1A2B" />
        <circle cx="91" cy="80" r="20" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
        <ellipse cx="91" cy="80" rx="9" ry="20" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.5" />
        <line x1="71" y1="80" x2="111" y2="80" stroke="#0E1A2B" strokeWidth="2.5" />
        <path d="M74 71h34M74 89h34" stroke="#0E1A2B" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="20" cy="30" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
      <circle cx="59" cy="107" r="4.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 8.2 Kalau OPD membuat survei
  "8.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EFF6FF" />
      <path d="M47 63h13l12-26h14" fill="none" stroke="#0E1A2B" strokeWidth="6.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M47 63h13l12-26h14" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 63l12 26h12" fill="none" stroke="#0E1A2B" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(-4 30 63)">
        <rect x="19" y="42" width="34" height="48" rx="7" fill="#0E1A2B" />
        <rect x="14" y="37" width="34" height="48" rx="7" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="14" y="37" width="34" height="13" rx="5.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="20" y="56" width="6.5" height="6.5" rx="2" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
        <path d="M30 59.5h12" stroke="#4A5B70" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="20" y="67" width="6.5" height="6.5" rx="2" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
        <path d="M30 70.5h10" stroke="#4A5B70" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M20 79h18" stroke="#5869E8" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g>
        <polygon points="62.5,53.5 72,63 62.5,72.5 53,63" fill="#0E1A2B" />
        <polygon points="60,51 69.5,60.5 60,70 50.5,60.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="60" cy="60.5" r="3.4" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>
      <g>
        <rect x="78" y="25" width="34" height="30" rx="8" fill="#0E1A2B" />
        <rect x="73" y="20" width="34" height="30" rx="8" fill="#2563EB" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M81 30h16M81 39h11" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="106.5" cy="24.5" r="10.5" fill="#0E1A2B" />
        <circle cx="104" cy="22" r="10.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="m99.2 22 3.3 3.3 6.3-6.6" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g>
        <rect x="83" y="81" width="30" height="23" rx="6.5" fill="#0E1A2B" />
        <rect x="78" y="76" width="30" height="23" rx="6.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="86" cy="87.5" r="3.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="1.8" />
        <path d="M93 84.5h9M93 90.5h7" stroke="#5869E8" strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <circle cx="21" cy="24" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
      <circle cx="56" cy="102" r="4.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 8.3 Catat, bakukan, reviu, perbarui
  "8.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EFF6FF" />
      <g>
        <rect x="22" y="90" width="19" height="19" rx="4" fill="#0E1A2B" />
        <rect x="17" y="85" width="19" height="19" rx="4" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M22.5 94.5h8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />

        <rect x="44" y="77" width="19" height="32" rx="4" fill="#0E1A2B" />
        <rect x="39" y="72" width="19" height="32" rx="4" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M44.5 82h8M44.5 89h8" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />

        <rect x="66" y="64" width="19" height="45" rx="4" fill="#0E1A2B" />
        <rect x="61" y="59" width="19" height="45" rx="4" fill="#2563EB" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="70.5" cy="70" r="3.4" fill="#FFFFFF" />

        <rect x="88" y="51" width="19" height="58" rx="4" fill="#0E1A2B" />
        <rect x="83" y="46" width="19" height="58" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3" />
        <path d="m87.5 58 3.6 3.6 6.8-7.2" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M12 106h104" stroke="#0E1A2B" strokeWidth="3.4" strokeLinecap="round" />
      <g>
        <path d="M48 31a16 16 0 0 1 28-10" fill="none" stroke="#0E1A2B" strokeWidth="10" strokeLinecap="round" />
        <path d="M48 31a16 16 0 0 1 28-10" fill="none" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" />
        <polygon points="78,13 80,26 67,23" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />

        <path d="M77 35a16 16 0 0 1-27 10" fill="none" stroke="#0E1A2B" strokeWidth="10" strokeLinecap="round" />
        <path d="M77 35a16 16 0 0 1-27 10" fill="none" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" />
        <polygon points="46,51 45,38 58,42" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />
      </g>
      <circle cx="107" cy="27" r="5.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.4" />
      <circle cx="22" cy="54" r="4.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 8.4 Peta besar
  "8.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#EFF6FF" />
      <circle cx="64" cy="64" r="39" fill="none" stroke="#0E1A2B" strokeWidth="3.2" />
      <circle cx="64" cy="64" r="26" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeDasharray="4 4" />
      <g>
        <circle cx="67.5" cy="67.5" r="19" fill="#0E1A2B" />
        <circle cx="64" cy="64" r="19" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <polygon points="64,41 70,58 64,64" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="64,41 58,58 64,64" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="87,64 70,70 64,64" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="87,64 70,58 64,64" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="64,87 58,70 64,64" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="64,87 70,70 64,64" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="41,64 58,58 64,64" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="41,64 58,70 64,64" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="64" cy="64" r="4.8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.4" />
      </g>
      <g>
        <circle cx="66.5" cy="27.5" r="8.5" fill="#0E1A2B" />
        <circle cx="64" cy="25" r="8.5" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="64" cy="25" r="2.8" fill="#FFFFFF" />

        <circle cx="94" cy="39" r="7" fill="#0E1A2B" />
        <circle cx="91.5" cy="36.5" r="7" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.6" />

        <circle cx="105.5" cy="66.5" r="8.5" fill="#0E1A2B" />
        <circle cx="103" cy="64" r="8.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="103" cy="64" r="2.8" fill="#FFFFFF" />

        <circle cx="94" cy="94" r="7" fill="#0E1A2B" />
        <circle cx="91.5" cy="91.5" r="7" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" />

        <circle cx="66.5" cy="105.5" r="8.5" fill="#0E1A2B" />
        <circle cx="64" cy="103" r="8.5" fill="#2563EB" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="64" cy="103" r="2.8" fill="#FFFFFF" />

        <circle cx="39" cy="94" r="7" fill="#0E1A2B" />
        <circle cx="36.5" cy="91.5" r="7" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.6" />

        <circle cx="27.5" cy="66.5" r="8.5" fill="#0E1A2B" />
        <circle cx="25" cy="64" r="8.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="25" cy="64" r="2.8" fill="#FFFFFF" />

        <circle cx="39" cy="39" r="7" fill="#0E1A2B" />
        <circle cx="36.5" cy="36.5" r="7" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" />
      </g>
    </g>
  ),
};

export function StepIconFallback(): ReactNode {
  return (
    <g transform="rotate(-4 64 64)">
      <circle cx="64" cy="64" r="46" fill="#E6F6FE" />
      <rect x="30" y="30" width="72" height="72" rx="12" fill="#0E1A2B" />
      <rect x="24" y="24" width="72" height="72" rx="12" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
      <path d="M40 50h40M40 65h28" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="79" cy="79" r="7" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
    </g>
  );
}

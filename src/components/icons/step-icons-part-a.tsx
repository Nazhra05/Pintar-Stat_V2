import type { ReactNode } from "react";

// Rich 3-layer multi-color Editorial Flat-Vector 2.5D Langkah illustrations (Part A: Kelas 0-3).
// viewBox 0 0 128 128, safe margin 8..120.
// Strictly transparent background, zero gradients/filters/blur shadows.
// Kelas palettes:
//   0: Sky #009FE3 (+ Yellow #FFC857, Coral #FF7970, Indigo #5869E8)
//   1: Teal #36B9A0 (+ Sky #009FE3, Yellow #FFC857, Coral #FF7970)
//   2: Violet #6758E8 (+ Cyan #62D3E8, Yellow #FFC857, Coral #FF7970)
//   3: Coral #FF7970 (+ Sky #009FE3, Yellow #FFC857, Violet #6758E8)

export const STEP_ICONS_PART_A: Record<
  | "0.1"
  | "0.2"
  | "0.3"
  | "0.4"
  | "1.1"
  | "1.2"
  | "1.3"
  | "1.4"
  | "2.1"
  | "2.2"
  | "2.3"
  | "2.4"
  | "3.1"
  | "3.2"
  | "3.3",
  () => ReactNode
> = {
  // 0.1 Data atau statistik?
  "0.1": () => (
    <g>
      <circle cx="64" cy="66" r="46" fill="#E6F6FE" />
      <ellipse cx="64" cy="66" rx="52" ry="30" transform="rotate(-14 64 66)" stroke="#0E1A2B" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.45" />
      <g transform="rotate(-14 38 60)">
        <rect x="20" y="30" width="44" height="58" rx="8" fill="#0E1A2B" />
        <rect x="15" y="25" width="44" height="58" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="15" y="25" width="44" height="14" rx="6" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M24 50h26M24 60h19M24 70h23" stroke="#4A5B70" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="rotate(-4 56 64)">
        <rect x="38" y="34" width="44" height="56" rx="8" fill="#0E1A2B" />
        <rect x="33" y="29" width="44" height="56" rx="8" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M42 46h26M42 56h18" stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="63" cy="70" r="6" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.4" />
      </g>
      <g transform="rotate(4 84 74)">
        <rect x="61" y="51" width="52" height="52" rx="10" fill="#0E1A2B" />
        <rect x="55" y="45" width="52" height="52" rx="10" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="59" y="49" width="44" height="8" rx="4" fill="#62D3E8" />
        <rect x="64" y="72" width="9" height="16" rx="2.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="76.5" y="61" width="9" height="27" rx="2.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
        <rect x="89" y="66" width="9" height="22" rx="2.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.4" />
      </g>
      <polygon points="103,18 106,25 113,28 106,31 103,38 100,31 93,28 100,25" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="18" cy="96" r="5" fill="#5869E8" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 0.2 Mengolah data jadi statistik
  "0.2": () => (
    <g>
      <circle cx="66" cy="64" r="46" fill="#E6F6FE" />
      <path d="M18 44C32 18 74 12 108 32" stroke="#0E1A2B" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.42" />
      <g transform="rotate(-7 36 52)">
        <rect x="19" y="33" width="44" height="48" rx="8" fill="#0E1A2B" />
        <rect x="13" y="27" width="44" height="48" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="13" y="27" width="44" height="14" rx="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M22 52h26M22 63h18M35 41v34" stroke="#0E1A2B" strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <path d="M51 68c8 4 12 5 18 2" stroke="#0E1A2B" strokeWidth="3.2" strokeLinecap="round" />
      <polygon points="64,61 74,70 61,76" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />
      <g>
        <rect x="69" y="79" width="15" height="29" rx="3.5" fill="#0E1A2B" />
        <rect x="64" y="74" width="15" height="29" rx="3.5" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="87" y="58" width="15" height="50" rx="3.5" fill="#0E1A2B" />
        <rect x="82" y="53" width="15" height="50" rx="3.5" fill="#5869E8" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="105" y="39" width="15" height="69" rx="3.5" fill="#0E1A2B" />
        <rect x="100" y="34" width="15" height="69" rx="3.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="103" y="38" width="9" height="6" rx="2" fill="#FFFFFF" opacity="0.65" />
      </g>
      <path d="M56 105h62" stroke="#0E1A2B" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="84" cy="24" r="7" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.6" />
      <rect x="20" y="92" width="12" height="12" rx="3" transform="rotate(18 26 98)" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 0.3 Dari mana datanya?
  "0.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#E6F6FE" />
      <ellipse cx="64" cy="64" rx="50" ry="38" stroke="#0E1A2B" strokeWidth="2" strokeDasharray="5 5" opacity="0.45" />
      <g>
        <rect x="18" y="25" width="38" height="38" rx="9" fill="#0E1A2B" />
        <rect x="12" y="19" width="38" height="38" rx="9" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="23.5" cy="30.5" r="4.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="38.5" cy="30.5" r="4.5" fill="#5869E8" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="23.5" cy="45.5" r="4.5" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="1.8" />
        <circle cx="38.5" cy="45.5" r="4.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>
      <g>
        <rect x="78" y="21" width="38" height="38" rx="9" fill="#0E1A2B" />
        <rect x="72" y="15" width="38" height="38" rx="9" fill="#FF7970" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="88" cy="32" r="9" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="m94.5 38.5 7 7" stroke="#0E1A2B" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="86" cy="30" r="2.8" fill="#FFC857" />
      </g>
      <g>
        <path d="M35 76h19l6 6h42v27H35V76Z" fill="#0E1A2B" />
        <path d="M29 70h19l6 6h42a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6V70Z" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <rect x="37" y="84" width="48" height="6" rx="3" fill="#62D3E8" />
        <circle cx="43" cy="96" r="3.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>
      <circle cx="108" cy="74" r="6" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.6" />
    </g>
  ),

  // 0.4 Siapa yang memakai angkamu
  "0.4": () => (
    <g>
      <circle cx="64" cy="68" r="46" fill="#E6F6FE" />
      <g>
        <polygon points="19,61 106,44 115,92 28,109" fill="#0E1A2B" />
        <polygon points="13,54 100,37 109,85 22,102" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <polygon points="19,58 55,51 60,79 25,86" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2" />
        <polygon points="62,50 96,43 102,75 68,82" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2" />
        <path d="M18 79c22-8 44 4 86-14" stroke="#FFC857" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M46 47l5 51M76 42l4 50" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M36 73c10-25 32-31 48-15" stroke="#0E1A2B" strokeWidth="3" strokeDasharray="5.5 4.5" fill="none" strokeLinecap="round" />
      <circle cx="35" cy="76" r="8.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
      <g transform="translate(65, 12)">
        <path d="M25 49s17-16 17-27a17 17 0 1 0-34 0c0 11 17 27 17 27Z" fill="#0E1A2B" transform="translate(4.5, 4.5)" />
        <path d="M25 49s17-16 17-27a17 17 0 1 0-34 0c0 11 17 27 17 27Z" fill="#FF7970" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="25" cy="22" r="7.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="25" cy="22" r="3" fill="#009FE3" />
      </g>
      <polygon points="24,25 27,31 33,34 27,37 24,43 21,37 15,34 21,31" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),

  // 1.1 Satu sel, satu nilai (Teal primary)
  "1.1": () => (
    <g>
      <circle cx="64" cy="66" r="46" fill="#E6FAF5" />
      <ellipse cx="64" cy="64" rx="52" ry="30" transform="rotate(-10 64 64)" stroke="#0E1A2B" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.4" />
      <g transform="rotate(-5 62 72)">
        <rect x="24" y="42" width="80" height="62" rx="10" fill="#0E1A2B" />
        <rect x="17" y="35" width="80" height="62" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="17" y="35" width="80" height="18" rx="8" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="17" y="53" width="40" height="22" fill="#E6FAF5" stroke="#0E1A2B" strokeWidth="2.4" />
        <path d="M17 75h80M57 53v44" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M26 44h22M66 44h22" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M26 64h21M26 86h19M66 86h21" stroke="#9CE7D6" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <g transform="rotate(5 88 42)">
        <rect x="67" y="23" width="48" height="34" rx="8" fill="#0E1A2B" />
        <rect x="61" y="17" width="48" height="34" rx="8" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M72 34h20" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="99" cy="25" r="4" fill="#FFC857" stroke="#0E1A2B" strokeWidth="1.8" />
      </g>
      <circle cx="23" cy="29" r="9.5" fill="#0E1A2B" transform="translate(2.5,2.5)" />
      <circle cx="23" cy="29" r="9.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
      <path d="m18.5 29 3 3 6-6.2" fill="none" stroke="#0E1A2B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),

  // 1.2 Satuan yang sama
  "1.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#E6FAF5" />
      <g transform="rotate(-7 64 86)">
        <rect x="19" y="79" width="92" height="24" rx="6" fill="#0E1A2B" />
        <rect x="13" y="73" width="92" height="24" rx="6" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M26 73v11M39 73v8M52 73v13M65 73v8M78 73v11M91 73v8" stroke="#0E1A2B" strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <g>
        <rect x="26" y="39" width="28" height="28" rx="6.5" fill="#0E1A2B" />
        <rect x="20" y="33" width="28" height="28" rx="6.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M28 47h12" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
      </g>
      <path d="M54 44h19" stroke="#FF7970" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M67 36.5 76 44l-9 7.5" fill="none" stroke="#0E1A2B" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <rect x="85" y="26" width="31" height="41" rx="7" fill="#0E1A2B" />
        <rect x="79" y="20" width="31" height="41" rx="7" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M87 34h15M87 45h10" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
      </g>
      <circle cx="28" cy="19" r="5.5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.6" />
      <polygon points="109,94 112,100 118,103 112,106 109,112 106,106 100,103 106,100" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),

  // 1.3 Satu nama untuk satu wilayah
  "1.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#E6FAF5" />
      <g transform="rotate(-11 36 30)">
        <rect x="16" y="19" width="46" height="20" rx="5" fill="#0E1A2B" />
        <rect x="12" y="15" width="46" height="20" rx="5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M20 25h24" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <g transform="rotate(7 38 96)">
        <rect x="18" y="86" width="46" height="20" rx="5" fill="#0E1A2B" />
        <rect x="14" y="82" width="46" height="20" rx="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M22 92h28" stroke="#0E1A2B" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <path d="M44 41l15 14M46 80l14-14" stroke="#0E1A2B" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(-6 78 64)">
        <path d="M48 42h44l20 23-20 23H48a7 7 0 0 1-7-7V49a7 7 0 0 1 7-7Z" fill="#0E1A2B" transform="translate(5.5, 5.5)" />
        <path d="M48 42h44l20 23-20 23H48a7 7 0 0 1-7-7V49a7 7 0 0 1 7-7Z" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="95" cy="65" r="6.5" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M54 57h27M54 70h19" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
      </g>
      <circle cx="104" cy="24" r="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.6" />
    </g>
  ),

  // 1.4 Tidak melapor bukan nol
  "1.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#E6FAF5" />
      <g transform="rotate(-6 38 66)">
        <rect x="17" y="34" width="44" height="60" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" strokeDasharray="7.5 5.5" />
        <path d="M29 64h20" stroke="#4A5B70" strokeWidth="3.8" strokeLinecap="round" />
        <circle cx="56" cy="36" r="12" fill="#0E1A2B" transform="translate(2.5,2.5)" />
        <circle cx="56" cy="36" r="12" fill="#FF7970" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M56 29.5v7.5" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="56" cy="42.2" r="2" fill="#FFFFFF" />
      </g>
      <g transform="rotate(6 88 66)">
        <rect x="72" y="39" width="44" height="60" rx="10" fill="#0E1A2B" />
        <rect x="66" y="33" width="44" height="60" rx="10" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3.2" />
        <ellipse cx="88" cy="63" rx="11" ry="16" fill="none" stroke="#FFFFFF" strokeWidth="5.2" />
      </g>
      <path d="M46 105c11 6 25 6 35 0" stroke="#0E1A2B" strokeWidth="2.4" strokeDasharray="4.5 4.5" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="20" r="5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.4" />
      <circle cx="108" cy="22" r="4.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.2" />
    </g>
  ),

  // 2.1 Total yang cocok (Violet primary)
  "2.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F0EEFE" />
      <ellipse cx="64" cy="64" rx="52" ry="30" transform="rotate(-12 64 64)" stroke="#0E1A2B" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.4" />
      <g transform="rotate(-4 62 64)">
        <rect x="27" y="29" width="82" height="76" rx="10" fill="#0E1A2B" />
        <rect x="20" y="22" width="82" height="76" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="78" y="22" width="24" height="52" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3" />
        <rect x="20" y="74" width="58" height="24" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M49 22v76M20 48h82" stroke="#0E1A2B" strokeWidth="2.8" />
        <rect x="78" y="74" width="24" height="24" rx="4" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="3" />
        <path d="m84 86 4.4 4.4 8-8.6" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M28 35h13M57 35h13M28 61h13M57 61h13" stroke="#6758E8" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="107" cy="20" r="6" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.6" />
      <rect x="12" y="96" width="12" height="12" rx="3" transform="rotate(14 18 102)" fill="#6758E8" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 2.2 Persen dari apa?
  "2.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F0EEFE" />
      <g transform="rotate(-5 64 78)">
        <rect x="21" y="77" width="92" height="28" rx="8" fill="#0E1A2B" />
        <rect x="15" y="71" width="92" height="28" rx="8" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="15" y="71" width="56" height="28" rx="8" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="71" y="71" width="36" height="28" rx="6" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2.8" />
        <line x1="71" y1="63" x2="71" y2="106" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g>
        <circle cx="49" cy="40" r="20" fill="#0E1A2B" />
        <circle cx="44" cy="35" r="20" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M44 35V15a20 20 0 0 1 20 20H44Z" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M44 35H24a20 20 0 0 0 20 20V35Z" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2.6" strokeLinejoin="round" />
      </g>
      <g transform="translate(80, 16)">
        <line x1="3" y1="33" x2="25" y2="5" stroke="#0E1A2B" strokeWidth="4.6" strokeLinecap="round" />
        <circle cx="5" cy="8" r="6.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="23" cy="30" r="6.5" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3" />
      </g>
    </g>
  ),

  // 2.3 Rata-rata atau median
  "2.3": () => (
    <g>
      <circle cx="64" cy="66" r="46" fill="#F0EEFE" />
      <polygon points="62,72 82,107 42,107" fill="#0E1A2B" />
      <polygon points="56,68 76,103 36,103" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3.2" strokeLinejoin="round" />
      <g transform="rotate(9 64 64)">
        <rect x="19" y="60" width="94" height="14" rx="7" fill="#0E1A2B" />
        <rect x="13" y="54" width="94" height="14" rx="7" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <circle cx="28" cy="41" r="8.5" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="46" cy="41" r="8.5" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="64" cy="41" r="8.5" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="96" cy="36" r="12" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
      </g>
      <path d="M22 25c24-9 50-9 72 2" stroke="#0E1A2B" strokeWidth="2" strokeDasharray="5 5" fill="none" opacity="0.4" />
      <circle cx="108" cy="96" r="5" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 2.4 Naik berapa?
  "2.4": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#F0EEFE" />
      <rect x="26" y="66" width="32" height="44" rx="7" fill="#0E1A2B" />
      <rect x="20" y="60" width="32" height="44" rx="7" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="3.2" />
      <rect x="20" y="60" width="32" height="12" rx="5" fill="#FFFFFF" opacity="0.65" stroke="#0E1A2B" strokeWidth="2.6" />
      <rect x="76" y="36" width="34" height="74" rx="7" fill="#0E1A2B" />
      <rect x="70" y="30" width="34" height="74" rx="7" fill="#6758E8" stroke="#0E1A2B" strokeWidth="3.2" />
      <rect x="74" y="36" width="26" height="10" rx="4" fill="#99DCF8" opacity="0.65" />
      <path d="M29 48c15-4 24-16 36-26" stroke="#FF7970" strokeWidth="5.2" fill="none" strokeLinecap="round" />
      <path d="M52 21h14v14" fill="none" stroke="#0E1A2B" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="27" r="11.5" fill="#0E1A2B" transform="translate(2.5,2.5)" />
      <circle cx="33" cy="27" r="11.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
      <path d="M33 21.5v11M27.5 27h11" stroke="#0E1A2B" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M12 106h104" stroke="#0E1A2B" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  ),

  // 3.1 Grafik untuk pertanyaan (Coral primary)
  "3.1": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF0EE" />
      <ellipse cx="64" cy="66" rx="52" ry="28" transform="rotate(-10 64 66)" stroke="#0E1A2B" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.4" />
      <g transform="rotate(-15 35 69)">
        <rect x="20" y="43" width="38" height="49" rx="7" fill="#0E1A2B" />
        <rect x="15" y="38" width="38" height="49" rx="7" fill="#009FE3" stroke="#0E1A2B" strokeWidth="3" />
        <polyline points="21,72 29,59 38,63 46,48" fill="none" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(15 92 69)">
        <rect x="76" y="43" width="38" height="49" rx="7" fill="#0E1A2B" />
        <rect x="71" y="38" width="38" height="49" rx="7" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3" />
        <circle cx="90" cy="62" r="12" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M90 62V50a12 12 0 0 1 12 12H90Z" fill="#6758E8" stroke="#0E1A2B" strokeWidth="2.4" strokeLinejoin="round" />
      </g>
      <g>
        <rect x="47" y="31" width="44" height="65" rx="9" fill="#0E1A2B" />
        <rect x="41" y="25" width="44" height="65" rx="9" fill="#FF7970" stroke="#0E1A2B" strokeWidth="3.2" />
        <rect x="49" y="61" width="8" height="20" rx="2" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="2.2" />
        <rect x="59.5" y="42" width="8" height="39" rx="2" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.2" />
        <rect x="70" y="51" width="8" height="30" rx="2" fill="#62D3E8" stroke="#0E1A2B" strokeWidth="2.2" />
      </g>
      <polygon points="103,16 106,22 112,25 106,28 103,34 100,28 94,25 100,22" fill="#36B9A0" stroke="#0E1A2B" strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),

  // 3.2 Grafik yang menipu
  "3.2": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF0EE" />
      <rect x="27" y="25" width="66" height="80" rx="10" fill="#0E1A2B" />
      <rect x="20" y="18" width="66" height="80" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
      <rect x="32" y="54" width="16" height="33" rx="3" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.8" />
      <rect x="56" y="34" width="16" height="53" rx="3" fill="#FF7970" stroke="#0E1A2B" strokeWidth="2.8" />
      <path d="M20 70l11-5.5 11 8 12-8 11 8 11-5.5 10 4" fill="none" stroke="#FFC857" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 70l11-5.5 11 8 12-8 11 8 11-5.5 10 4" fill="none" stroke="#0E1A2B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(66, 58)">
        <line x1="34" y1="34" x2="46" y2="46" stroke="#0E1A2B" strokeWidth="8.5" strokeLinecap="round" />
        <line x1="34" y1="34" x2="46" y2="46" stroke="#6758E8" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="19" fill="#0E1A2B" />
        <circle cx="20" cy="20" r="18.5" fill="#FFC857" stroke="#0E1A2B" strokeWidth="3.2" />
        <ellipse cx="20" cy="20" rx="6.2" ry="9.4" fill="none" stroke="#0E1A2B" strokeWidth="3.6" />
      </g>
      <circle cx="102" cy="24" r="5.5" fill="#6758E8" stroke="#0E1A2B" strokeWidth="2.4" />
    </g>
  ),

  // 3.3 Judul, satuan, tahun, sumber
  "3.3": () => (
    <g>
      <circle cx="64" cy="64" r="46" fill="#FFF0EE" />
      <g transform="rotate(-3 64 66)">
        <rect x="30" y="36" width="76" height="64" rx="10" fill="#0E1A2B" />
        <rect x="23" y="29" width="76" height="64" rx="10" fill="#FFFFFF" stroke="#0E1A2B" strokeWidth="3.2" />
        <path d="M23 50h76M23 71h76M56 50v43" stroke="#DCE5EE" strokeWidth="3" />
        <rect x="18" y="16" width="66" height="19" rx="7" fill="#FF7970" stroke="#0E1A2B" strokeWidth="3" />
        <path d="M29 25.5h38" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
        <rect x="86" y="36" width="27" height="17" rx="6" fill="#FFC857" stroke="#0E1A2B" strokeWidth="2.8" />
        <circle cx="99.5" cy="44.5" r="3" fill="#0E1A2B" />
        <rect x="13" y="84" width="38" height="18" rx="6" fill="#009FE3" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M22 93h20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="61" y="84" width="47" height="18" rx="6" fill="#6758E8" stroke="#0E1A2B" strokeWidth="2.8" />
        <path d="M70 93h29" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  ),
};

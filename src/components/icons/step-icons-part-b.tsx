import type { ReactNode } from "react";

// Rich 3-layer multi-color Editorial Flat-Vector 2.5D Langkah illustrations (Part B: Kelas 4-5 + Fallback).
// viewBox 0 0 128 128, safe margin 8..120.
// Strictly transparent background, zero gradients/filters/blur shadows.
// Kelas palettes:
//   4: Indigo #5869E8 (+ Cyan #62D3E8, Teal #36B9A0, Yellow #FFC857)
//   5: Warm Yellow #FFC857 (+ Violet #6758E8, Sky #009FE3, Teal #36B9A0)

export const STEP_ICONS_PART_B: Record<
  "4.1" | "4.2" | "4.3" | "4.4" | "5.1" | "5.2" | "5.3" | "5.4",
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

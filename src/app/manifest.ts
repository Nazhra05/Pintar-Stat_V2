import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PINTAR-STAT - BPS Kabupaten Solok Selatan",
    short_name: "PINTAR-STAT",
    description: "Microlearning pembinaan statistik sektoral Kabupaten Solok Selatan",
    start_url: "/",
    display: "standalone",
    background_color: "#EEF7FD",
    theme_color: "#0D2B45",
    lang: "id",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

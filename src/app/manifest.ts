import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pink Relation",
    short_name: "Pink Relation",
    description:
      "Fünf Minuten am Tag, um dich auf ein Gespräch mit dir selbst oder deiner*m Partner*in vorzubereiten.",
    lang: "de",
    start_url: "/heute",
    display: "standalone",
    background_color: "#f3efe3",
    theme_color: "#f3efe3",
    icons: [
      { src: "/icons/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/app-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NOMI",
    short_name: "NOMI",
    description: "Comprá y vendé local con más confianza.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#072f31",
    lang: "es-NI",
    icons: [{ src: "/icon.png", sizes: "192x192", type: "image/png" }],
  };
}

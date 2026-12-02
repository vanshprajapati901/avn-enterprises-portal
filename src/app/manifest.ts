import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AVN Enterprises — Namaste India Ice Cream",
    short_name: "AVN Ice Cream",
    description:
      "AVN Enterprises Meerut — Namaste India Ice Cream Wholesale & Bulk Event Ordering App",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#4b1e0e",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
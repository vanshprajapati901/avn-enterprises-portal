import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AVN Enterprises — Namaste India Ice Cream",
    short_name: "AVN Enterprises",
    description:
      "AVN Enterprises Meerut — Namaste India Ice Cream Wholesale & Bulk Event Ordering App",
    start_url: "/",
    display: "standalone",
    background_color: "#070612",
    theme_color: "#070612",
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
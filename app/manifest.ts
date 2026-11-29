import type { MetadataRoute } from "next"
import { ICON_BACKGROUND } from "./brand-icon"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SONA Show Tracker",
    short_name: "SONA",
    description: "Track the shows you've been to and the ones coming up",
    start_url: "/",
    display: "standalone",
    background_color: ICON_BACKGROUND,
    theme_color: ICON_BACKGROUND,
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  }
}

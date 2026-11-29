import { ImageResponse } from "next/og"

// Shared artwork for the app icons: a neon "S" on the app's dark background
export const ICON_BACKGROUND = "#0e0f16"
const NEON_CYAN = "#00d9e8"

export function renderBrandIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 45%, #13303a 0%, ${ICON_BACKGROUND} 70%)`,
        }}
      >
        <div
          style={{
            fontSize: size * 0.62,
            fontWeight: 700,
            color: NEON_CYAN,
            lineHeight: 1,
            marginTop: -size * 0.04,
            textShadow: `0 0 ${size * 0.06}px ${NEON_CYAN}, 0 0 ${size * 0.16}px rgba(0, 217, 232, 0.6)`,
          }}
        >
          S
        </div>
      </div>
    ),
    { width: size, height: size }
  )
}

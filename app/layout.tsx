import type React from "react"
import type { Metadata, Viewport } from "next"
import { Roboto } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import "./globals.css"

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
})

export const metadata: Metadata = {
  title: "SONA - Show Tracker",
  description: "Cyberpunk-themed show tracking dashboard",
  applicationName: "SONA",
  // Lets "Add to Home Screen" open the app full-screen, without the browser's address bar
  appleWebApp: {
    capable: true,
    title: "SONA",
    statusBarStyle: "black",
  },
}

export const viewport: Viewport = {
  themeColor: "#0e0f16",
  // Extend into the iPhone's rounded corners / home indicator area (we pad with safe-area insets)
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${roboto.variable} font-sans antialiased`}>
        {children}
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            classNames: {
              toast: "!bg-card/95 !backdrop-blur-sm !border-border/50 !font-mono !text-xs",
              success: "!border-primary/50 !text-primary",
              error: "!border-destructive/50 !text-destructive",
            },
          }}
        />
        <Analytics />
      </body>
    </html>
  )
}

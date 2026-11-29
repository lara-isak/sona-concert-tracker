import type React from "react"
import type { Metadata } from "next"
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

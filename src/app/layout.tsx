import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Super Demo - Experience the Platform",
  description: "Explore Super's all-in-one business platform with this interactive demo. No signup required.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}

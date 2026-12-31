import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Footer } from "@/components/layout/footer"
import { Header } from "@/components/layout/header"
import { Toaster } from "@/components/ui/sonner"
import { archivo, bodoni } from "@/lib/fonts"
import { AuthProvider } from "@/features/account"
import { BookingProvider } from "@/features/bookings"

export const metadata: Metadata = {
  title: {
    default: "Lozzato BarberShop",
    template: "%s | Lozzato BarberShop",
  },
  description: "Escolha a barbearia e reserve seu horário.",
}

export const viewport: Viewport = {
  themeColor: "#0d0b0a",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark" data-scroll-behavior="smooth">
      <body className={`${archivo.className} ${bodoni.variable}`}>
        <AuthProvider>
          <BookingProvider>
            <div className="relative flex min-h-dvh flex-col">
              <Header />
              <main className="flex-1 overflow-x-clip">{children}</main>
              <Footer />
            </div>
          </BookingProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
}

import { Archivo, Bodoni_Moda, Michroma } from "next/font/google"

export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] })

export const michroma = Michroma({ weight: "400", subsets: ["latin"] })

// A letra do "BarberShop". Fora da marca, só escreve as horas.
export const bodoni = Bodoni_Moda({
  weight: "600",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-hour",
})

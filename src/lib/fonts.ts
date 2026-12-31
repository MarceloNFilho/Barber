import { Archivo, Bodoni_Moda, Michroma } from "next/font/google"

export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] })

export const michroma = Michroma({ weight: "400", subsets: ["latin"] })

export const bodoni = Bodoni_Moda({
  weight: "600",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-hour",
})

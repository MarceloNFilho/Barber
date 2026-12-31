import Image from "next/image"
import type { ReactNode } from "react"
import { LocalDate } from "@/components/ui/local-date"

interface HomeBannerProps {
  title: string
  children: ReactNode
}

export function HomeBanner({ title, children }: HomeBannerProps) {
  return (
    <section className="relative isolate mt-[-69px] lg:mt-[-81px]">
      <div className="banner-photo absolute inset-x-0 top-10 -z-10 h-[320px] lg:top-0 lg:bottom-0 lg:left-[14%] lg:h-auto">
        <Image
          src="/hero.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 86vw, 210vw"
          className="object-cover object-[56%_30%] lg:object-[50%_18%]"
        />
      </div>

      <div className="page flex min-h-[420px] flex-col justify-end pt-[212px] pb-8 lg:min-h-[500px] lg:pt-28 lg:pb-12">
        <p className="text-foreground/80">
          <LocalDate value={new Date()} format="full" />
        </p>
        <h1 className="type-banner mt-2">{title}</h1>
        {children}
      </div>
    </section>
  )
}

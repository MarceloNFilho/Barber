"use client"

import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="dark"
    // No alto, para não cobrir o botão de confirmar das janelas laterais.
    position="top-center"
    toastOptions={{
      classNames: {
        toast:
          "!rounded-lg !border-border !bg-popover !font-[inherit] !text-[0.9375rem] !text-foreground",
        success: "[&_[data-icon]]:text-success",
        error: "[&_[data-icon]]:text-destructive",
      },
    }}
    {...props}
  />
)

export { Toaster }

"use client"

import { cn } from "@/lib/utils"
import { Slot } from "@radix-ui/react-slot"
import { type ComponentProps, createContext, useContext, useId } from "react"
import {
  Controller,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  FormProvider,
  useFormContext,
} from "react-hook-form"

const Form = FormProvider

const FormFieldContext = createContext<string | null>(null)
const FormItemContext = createContext<string | null>(null)

function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return (
    <FormFieldContext.Provider value={props.name}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

function useFormField() {
  const name = useContext(FormFieldContext)
  const id = useContext(FormItemContext)
  const { getFieldState, formState } = useFormContext()
  if (!name || !id) {
    throw new Error("Form fields need a FormField and a FormItem")
  }

  return {
    formItemId: `${id}-form-item`,
    formMessageId: `${id}-form-item-message`,
    error: getFieldState(name, formState).error,
  }
}

function FormItem({ className, ...props }: ComponentProps<"div">) {
  const id = useId()

  return (
    <FormItemContext.Provider value={id}>
      <div className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  )
}

function FormControl(props: ComponentProps<typeof Slot>) {
  const { error, formItemId, formMessageId } = useFormField()

  return (
    <Slot
      id={formItemId}
      aria-describedby={error ? formMessageId : undefined}
      aria-invalid={!!error}
      {...props}
    />
  )
}

function FormMessage({ className, ...props }: ComponentProps<"p">) {
  const { error, formMessageId } = useFormField()
  if (!error?.message) return null

  return (
    <p
      id={formMessageId}
      className={cn("text-sm font-medium text-destructive", className)}
      {...props}
    >
      {error.message}
    </p>
  )
}

export { Form, FormControl, FormField, FormItem, FormMessage }

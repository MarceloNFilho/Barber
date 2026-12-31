interface TitleProps {
  label: string
}

export function Title({ label }: TitleProps) {
  return <h2 className="type-section">{label}</h2>
}

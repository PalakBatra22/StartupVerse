import type { ComponentProps } from 'react'

type MoneyInputProps = Omit<ComponentProps<'input'>, 'type' | 'required'> & {
  label: string
}

export function MoneyInput({ label, ...props }: MoneyInputProps) {
  return (
    <label>
      {label} (₹)
      <input type="number" required {...props} />
    </label>
  )
}

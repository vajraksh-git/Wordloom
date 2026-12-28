import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'

const control = 'inline-flex items-center justify-center gap-2 min-h-(--target-size) min-w-(--target-size) rounded-control px-3 sm:px-4 py-2 font-semibold text-center transition-colors duration-(--tap-duration)'

export function Button({ type = 'button', variant = 'primary', ...props }: ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary'
}) {
  const style = variant === 'primary'
    ? 'bg-primary text-surface hover:bg-primary-hover shadow-raised'
    : 'border border-line bg-surface text-ink hover:bg-sage'
  return <button type={type} {...props} className={control + ' ' + style + ' aria-pressed:underline disabled:opacity-60'} />
}

export function ActionLink({ to, children }: Pick<ComponentProps<typeof Link>, 'to' | 'children'>) {
  return <Link to={to} className={control + ' bg-primary text-surface hover:bg-primary-hover shadow-raised'}>{children}</Link>
}

export function Checkbox({ label, checked, onChange }: {
  label: string
  checked: boolean
  onChange: (enabled: boolean) => void
}) {
  return (
    <label className="flex min-h-(--target-size) cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-6 accent-primary" checked={checked}
        onChange={event => onChange(event.target.checked)} />
      {label}
    </label>
  )
}

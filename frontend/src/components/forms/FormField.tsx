import { FieldValues, Path, UseFormRegister } from 'react-hook-form'

interface Props<T extends FieldValues> {
  label: string
  name: Path<T>
  register: UseFormRegister<T>
  type?: string
  error?: string
}

export const FormField = <T extends FieldValues,>({ label, name, register, type = 'text', error }: Props<T>) => (
  <div className="space-y-1">
    <label className="text-sm font-medium">{label}</label>
    <input type={type} {...register(name)} className="h-10 w-full rounded-md border border-black/20 bg-transparent px-3 font-mono text-sm" />
    {error ? <p className="text-xs text-red-600">{error}</p> : null}
  </div>
)

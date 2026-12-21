import React, { useState, useEffect, memo } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { Button } from './ui/Primitives'

interface PriceRangeFilterProps {
  idPrefix?: string
  appliedMin?: number
  appliedMax?: number
  onApply: (min?: number, max?: number) => void
}

/**
 * Componente aislado (memoizado) de Rango de Precio.
 * Escribir o elegir valores en Mínimo / Máximo SOLO actualiza el estado local de este componente:
 * NO re-renderiza el catálogo ni llama a la API hasta que el usuario pulsa explícitamente "Aplicar rango".
 */
export const PriceRangeFilter = memo(function PriceRangeFilter({
  idPrefix = 'desktop',
  appliedMin,
  appliedMax,
  onApply,
}: PriceRangeFilterProps) {
  const [minStr, setMinStr] = useState(appliedMin !== undefined ? String(appliedMin) : '')
  const [maxStr, setMaxStr] = useState(appliedMax !== undefined ? String(appliedMax) : '')
  const [error, setError] = useState<string | null>(null)

  // Sincroniza cuando desde afuera limpian los filtros
  useEffect(() => {
    setMinStr(appliedMin !== undefined ? String(appliedMin) : '')
    setMaxStr(appliedMax !== undefined ? String(appliedMax) : '')
    setError(null)
  }, [appliedMin, appliedMax])

  const sanitize = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '')
    const parts = cleaned.split('.')
    if (parts.length <= 2) return cleaned
    return `${parts[0]}.${parts.slice(1).join('')}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const minVal = minStr.trim() !== '' ? Number(minStr) : undefined
    const maxVal = maxStr.trim() !== '' ? Number(maxStr) : undefined

    if ((minVal !== undefined && (Number.isNaN(minVal) || minVal < 0)) ||
        (maxVal !== undefined && (Number.isNaN(maxVal) || maxVal < 0))) {
      setError('Ingresa valores numéricos válidos mayores o iguales a 0.')
      return
    }
    if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
      setError('El precio mínimo no puede ser mayor que el máximo.')
      return
    }
    onApply(minVal, maxVal)
  }

  const handlePreset = (min?: number, max?: number) => {
    setMinStr(min !== undefined ? String(min) : '')
    setMaxStr(max !== undefined ? String(max) : '')
    setError(null)
  }

  const hasApplied = appliedMin !== undefined || appliedMax !== undefined
  const isDirty =
    (minStr.trim() === '' ? undefined : Number(minStr)) !== appliedMin ||
    (maxStr.trim() === '' ? undefined : Number(maxStr)) !== appliedMax

  return (
    <form onSubmit={handleSubmit} className="border-t border-slate-200 pt-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase text-slate-500">Rango de precio</h3>
        {hasApplied && (
          <button
            type="button"
            onClick={() => {
              setMinStr('')
              setMaxStr('')
              setError(null)
              onApply(undefined, undefined)
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Restablecer
          </button>
        )}
      </div>

      {/* Sugerencias rápidas que SOLO rellenan las cajas sin recargar la página */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handlePreset(0, 80)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
        >
          Hasta $80
        </button>
        <button
          type="button"
          onClick={() => handlePreset(80, 180)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
        >
          $80 – $180
        </button>
        <button
          type="button"
          onClick={() => handlePreset(180, undefined)}
          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
        >
          $180+
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor={`${idPrefix}-precio-min`} className="block text-[11px] font-semibold text-slate-600 mb-1">
            Mínimo
          </label>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-2.5 text-xs font-semibold text-slate-400">$</span>
            <input
              id={`${idPrefix}-precio-min`}
              aria-label="Precio mínimo"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={minStr}
              onChange={(e) => {
                setMinStr(sanitize(e.target.value))
                setError(null)
              }}
              className="w-full rounded-lg border border-slate-300 bg-white pl-6 pr-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-precio-max`} className="block text-[11px] font-semibold text-slate-600 mb-1">
            Máximo
          </label>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-2.5 text-xs font-semibold text-slate-400">$</span>
            <input
              id={`${idPrefix}-precio-max`}
              aria-label="Precio máximo"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="Sin tope"
              value={maxStr}
              onChange={(e) => {
                setMaxStr(sanitize(e.target.value))
                setError(null)
              }}
              className="w-full rounded-lg border border-slate-300 bg-white pl-6 pr-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-[11px] font-semibold text-red-600 leading-snug">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant={isDirty ? 'primary' : 'outline'}
        size="sm"
        className="w-full"
      >
        <Check className="h-3.5 w-3.5" /> Aplicar rango
      </Button>
    </form>
  )
})

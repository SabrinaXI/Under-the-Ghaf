import { useId } from 'react'

/**
 * Big, touch-friendly number input with optional − / + steppers.
 * Value is kept as a string while typing, so the farmer can clear the box.
 */
export default function NumberField({
  label,
  hint,
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  decimal = false,
  stepper = true,
  error,
}) {
  const id = useId()
  const hintId = `${id}-hint`
  const errId = `${id}-err`

  const bump = (dir) => {
    const n = parseFloat(value)
    const base = Number.isFinite(n) ? n : 0
    const next = Math.max(min, base + dir * step)
    onChange(String(decimal ? Math.round(next * 100) / 100 : Math.round(next)))
  }

  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      <div className="number-row">
        {stepper && (
          <button type="button" className="step-btn" onClick={() => bump(-1)} aria-label={`− ${label}`}>
            −
          </button>
        )}
        <div className="number-input-wrap">
          <input
            id={id}
            className="number-input"
            type="text"
            inputMode={decimal ? 'decimal' : 'numeric'}
            value={value}
            onChange={(e) => onChange(e.target.value.replace(',', '.'))}
            aria-describedby={[hint && hintId, error && errId].filter(Boolean).join(' ') || undefined}
            aria-invalid={Boolean(error)}
          />
          {unit && <span className="number-unit">{unit}</span>}
        </div>
        {stepper && (
          <button type="button" className="step-btn" onClick={() => bump(1)} aria-label={`+ ${label}`}>
            +
          </button>
        )}
      </div>
      {error && (
        <p id={errId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

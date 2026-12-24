import { LEVEL_NAMES, levelFor, type LevelEstimate } from '@/lib/wages/levels'
import { formatMoney, formatThousands } from '@/lib/format-money'

export interface Scale {
  min: number
  max: number
}

// One scale for every occupation on screen, so the salary line sits in the same place in each chart
export function scaleFor(wages: number[]): Scale {
  return {
    min: Math.floor((Math.min(...wages) * 0.85) / 10_000) * 10_000,
    max: Math.ceil((Math.max(...wages) * 1.1) / 10_000) * 10_000,
  }
}

const levelName = (level: number) => (level === 0 ? 'Below Level I' : `Level ${LEVEL_NAMES[level - 1]}`)

function Bar({ wages, salary, scale }: { wages: number[]; salary: number; scale: Scale }) {
  const at = (wage: number) => Math.min(100, Math.max(0, ((wage - scale.min) / (scale.max - scale.min)) * 100))
  return (
    <div className="relative h-9 border-b border-line" aria-hidden>
      {wages.map((wage, i) => (
        <span
          key={i}
          className={`level-${i + 1} absolute inset-y-0 overflow-hidden px-2 text-sm font-bold leading-9`}
          style={{ left: `${at(wage)}%`, width: `${at(wages[i + 1] ?? scale.max) - at(wage)}%` }}
        >
          {LEVEL_NAMES[i]}
        </span>
      ))}
      {/* The edge keeps the line visible on every level color */}
      <span className="absolute -inset-y-1.5 -ml-px w-[3px] bg-mark ring-2 ring-page" style={{ left: `${at(salary)}%` }} />
    </div>
  )
}

function change(before: number, after: number) {
  if (after === before) return before === 0 ? null : 'Same level'
  if (after === 0) return 'Falls below the minimum'
  return `Drops ${before - after} ${before - after === 1 ? 'level' : 'levels'}`
}

interface SalaryChartProps {
  today: number[]
  estimated: (LevelEstimate | null)[] | null
  ruleAhead: boolean
  salary: number
  scale: Scale
}

export function SalaryChart({ today, estimated, ruleAhead, salary, scale }: SalaryChartProps) {
  const now = levelFor(salary, today)
  // The bar needs every level below the one it draws, so stop at the first gap
  const known = estimated ? estimated.slice(0, estimated.includes(null) ? estimated.indexOf(null) : 4).map(e => e!.wage) : []
  const next = levelFor(salary, known)
  const unsure = known.length < 4 && next === known.length
  const shift = change(now, next)

  return (
    <div className="space-y-2">
      <p><span className="text-mute">Today:</span> <strong>{levelName(now)}</strong></p>
      <Bar wages={today} salary={salary} scale={scale} />

      {estimated && known.length > 0 ? (
        <>
          <p className="pt-2">
            <span className="text-mute">From February 9 (estimate):</span>{' '}
            <strong>{unsure ? `${levelName(next)} or higher` : levelName(next)}</strong>
            {!unsure && shift && <strong className={shift === 'Same level' ? 'text-mute' : 'text-mark'}> {shift}</strong>}
          </p>
          <Bar wages={known} salary={salary} scale={scale} />
        </>
      ) : ruleAhead && (
        <p className="pt-2 text-mute">No February 9 estimate. BLS does not publish enough wages for this job in this area.</p>
      )}

      <div className="flex justify-between text-sm text-mute" aria-hidden>
        <span>{formatThousands(scale.min)}</span>
        <span>{formatThousands((scale.min + scale.max) / 2)}</span>
        <span>{formatThousands(scale.max)}</span>
      </div>
    </div>
  )
}

interface SalaryInputProps {
  salary: number
  scale: Scale
  onChange: (salary: number) => void
  hint?: string
}

export function SalaryInput({ salary, scale, onChange, hint }: SalaryInputProps) {
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <label htmlFor="salary">Yearly salary</label>
        <input
          id="salary"
          inputMode="numeric"
          value={formatMoney(salary)}
          onChange={e => onChange(Math.min(9_999_999, Number(e.target.value.replace(/\D/g, ''))))}
          className="field w-32 text-right font-bold"
        />
      </div>
      <input
        type="range"
        aria-label="Yearly salary"
        aria-valuetext={formatMoney(salary)}
        min={scale.min}
        max={scale.max}
        step={1000}
        value={salary}
        onChange={e => onChange(Number(e.target.value))}
        className="slider"
      />
      {hint && <p className="text-sm text-mute">{hint}</p>}
    </div>
  )
}

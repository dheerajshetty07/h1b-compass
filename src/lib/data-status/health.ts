const HOUR = 3_600_000

export interface Health {
  ok: boolean
  label: string
}

type Log = { status: string; lastChecked: string; version: string | null } | undefined

// The refresh runs once a day, so 36 hours without one means a run was missed.
export function policyHealth(log: Log, now: Date): Health {
  if (!log) return { ok: false, label: 'Not loaded yet' }
  if (log.status !== 'success') return { ok: false, label: 'Last check failed, showing the previous documents' }
  const late = now.getTime() - new Date(log.lastChecked).getTime() > 36 * HOUR
  return late ? { ok: false, label: 'Daily check is late' } : { ok: true, label: 'Up to date' }
}

// A wage year runs from July 1 to June 30: "2026" covers July 2026 to June 2027.
export function wageYearHealth(log: Log, now: Date): Health {
  if (!log?.version) return { ok: false, label: 'Not loaded yet' }
  const expired = now.getTime() >= Date.UTC(Number(log.version) + 1, 6, 1)
  return expired ? { ok: false, label: 'A newer wage year is out' } : { ok: true, label: 'Current wage year' }
}

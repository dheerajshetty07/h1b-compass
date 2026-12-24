// The search lives in the address bar, so every result can be shared as a link
export function wageStrategyUrl(title: string, area: string, salary?: number) {
  const params = new URLSearchParams({ title, area })
  if (salary) params.set('salary', String(salary))
  return `/wage-strategy?${params}`
}

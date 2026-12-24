// A fixed locale and time zone, so the server and every browser print the same text
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })
}

export const formatMoney = (amount: number) => `$${Math.round(amount).toLocaleString('en-US')}`
export const formatThousands = (amount: number) => `$${Math.round(amount / 1000)}k`

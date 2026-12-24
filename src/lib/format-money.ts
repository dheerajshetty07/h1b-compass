export const formatMoney = (amount: number) => `$${Math.round(amount).toLocaleString('en-US')}`
export const formatThousands = (amount: number) => `$${Math.round(amount / 1000)}k`

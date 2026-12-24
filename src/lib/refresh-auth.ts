import { createHash, timingSafeEqual } from 'node:crypto'

export type RefreshAuth = 'ok' | 'unauthorized' | 'not-configured'

const digest = (value: string) => createHash('sha256').update(value).digest()

// Vercel Cron sends "Authorization: Bearer <CRON_SECRET>". Without a secret the endpoint stays closed.
export function checkRefreshAuth(header: string | null, secret: string | undefined): RefreshAuth {
    if (!secret) return 'not-configured'
    if (!header) return 'unauthorized'
    return timingSafeEqual(digest(header), digest(`Bearer ${secret}`)) ? 'ok' : 'unauthorized'
}

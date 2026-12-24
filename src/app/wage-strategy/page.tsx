import type { Metadata } from 'next'
import { Suspense } from 'react'
import { WageStrategy } from '@/components/wages/WageStrategy'

export const metadata: Metadata = {
  title: 'Wage Strategy - H1B Compass',
  description: 'Compare a salary with H-1B prevailing wage levels today and under the February 2027 rule, in all 530 wage areas.',
}

export default function WageStrategyPage() {
  return (
    <Suspense>
      <WageStrategy />
    </Suspense>
  )
}

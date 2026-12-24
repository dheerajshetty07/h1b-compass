'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { OccupationWages } from '@/lib/wages/compare'
import { SalaryChart, SalaryInput, scaleFor } from '@/components/wages/SalaryChart'

interface ExampleComparisonProps {
  wages: OccupationWages & { today: number[] }
  ruleAhead: boolean
  title: string
  place: string
  href: string
}

// A working example, so visitors see what the tool does before typing anything
export function ExampleComparison({ wages, ruleAhead, title, place, href }: ExampleComparisonProps) {
  const { today, estimated } = wages
  const [salary, setSalary] = useState(Math.round((today[1] + today[2]) / 2000) * 1000)
  const scale = scaleFor([...today, ...(estimated ?? []).flatMap(e => (e ? [e.wage] : []))])

  return (
    <section aria-label="Example" className="space-y-4">
      <h2>{title} in {place}</h2>
      <SalaryInput salary={salary} scale={scale} onChange={setSalary} />
      <SalaryChart today={today} estimated={estimated} ruleAhead={ruleAhead} salary={salary} scale={scale} />
      <Link href={href} className="link inline-block py-1 font-semibold">See every occupation for this title</Link>
    </section>
  )
}

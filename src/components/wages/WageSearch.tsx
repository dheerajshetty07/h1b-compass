'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { searchAreas, type Area } from '@/lib/wages/areas'
import { wageStrategyUrl } from '@/lib/wages/url'
import { AreaField, useAreas } from '@/components/wages/AreaField'

export function WageSearch({ title: initialTitle = '', area: initialArea = '' }: { title?: string; area?: string }) {
  const router = useRouter()
  const areas = useAreas()
  const [title, setTitle] = useState(initialTitle)
  const [typed, setTyped] = useState<string | null>(null)
  const [picked, setPicked] = useState<Area | null>(null)
  const [error, setError] = useState('')

  const selected = picked ?? (typed === null ? areas.find(a => a.code === initialArea) ?? null : null)
  const areaText = typed ?? selected?.name ?? ''

  function submit(e: React.FormEvent) {
    e.preventDefault()
    // Typing "Seattle, WA" and pressing the button should work without picking from the list
    const area = selected ?? searchAreas(areas, areaText)[0]?.area
    if (!title.trim() || !area) {
      setError(!title.trim() ? 'Enter a job title.' : 'Choose a city or county from the list.')
      return
    }
    setError('')
    setPicked(area)
    setTyped(area.name)
    router.push(wageStrategyUrl(title.trim(), area.code), { scroll: false })
  }

  return (
    <form onSubmit={submit} className="grid items-start gap-4 md:grid-cols-[1fr_1fr_auto]">
      <div>
        <label htmlFor="job-title" className="mb-1.5 block font-semibold">Job title</label>
        <input
          id="job-title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Data Analyst"
          maxLength={200}
          autoComplete="off"
          className="field"
        />
      </div>
      <AreaField
        areas={areas}
        text={areaText}
        selected={selected}
        onText={text => { setTyped(text); setPicked(null) }}
        onSelect={area => { setPicked(area); setTyped(area.name) }}
      />
      <button className="btn btn-primary md:mt-[1.875rem]">Compare wages</button>
      {error && <p role="alert" className="font-semibold text-mark md:col-span-3">{error}</p>}
    </form>
  )
}

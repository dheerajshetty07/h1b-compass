'use client'

import { useEffect, useId, useState } from 'react'
import { searchAreas, type Area } from '@/lib/wages/areas'

// The list is about 25 KB, so it loads only on pages that ask for a location
export function useAreas() {
  const [areas, setAreas] = useState<Area[]>([])
  useEffect(() => {
    import('@/data/areas.json').then(file => setAreas(file.default))
  }, [])
  return areas
}

interface AreaFieldProps {
  areas: Area[]
  text: string
  selected: Area | null
  onText: (text: string) => void
  onSelect: (area: Area) => void
}

export function AreaField({ areas, text, selected, onText, onSelect }: AreaFieldProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const matches = open && !selected ? searchAreas(areas, text) : []
  const noMatch = open && !selected && areas.length > 0 && text.trim().length > 2 && matches.length === 0

  const choose = (area: Area) => {
    onSelect(area)
    setOpen(false)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (matches.length === 0) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((active + (e.key === 'ArrowDown' ? 1 : matches.length - 1)) % matches.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(matches[active].area)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1.5 block font-semibold">City or county</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={matches.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={matches.length > 0 ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        aria-describedby={`${id}-hint`}
        autoComplete="off"
        placeholder="San Jose, CA"
        value={text}
        onChange={e => { onText(e.target.value); setOpen(true); setActive(0) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="field"
      />
      {matches.length > 0 && (
        <ul id={`${id}-list`} role="listbox" aria-label="Wage areas" className="absolute z-10 mt-1 max-h-80 w-full overflow-y-auto border border-mute bg-surface shadow-lg">
          {matches.map(({ area, county }, i) => (
            <li
              key={area.code}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              // Runs before the field loses focus and closes the list
              onMouseDown={e => { e.preventDefault(); choose(area) }}
              onMouseEnter={() => setActive(i)}
              className="cursor-pointer px-3.5 py-2.5 aria-selected:bg-soft"
            >
              {area.name}
              {county && <span className="block text-sm text-mute">Includes {county}</span>}
            </li>
          ))}
        </ul>
      )}
      <p id={`${id}-hint`} role="status" className="mt-1.5 text-sm text-mute">
        {noMatch ? 'No match. Try the county, such as “Santa Clara County”.' : 'Where the work is done. For remote work, that is usually your home.'}
      </p>
    </div>
  )
}

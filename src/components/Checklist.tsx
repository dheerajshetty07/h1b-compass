'use client'

import { STAGES } from '@/lib/stages'
import { useSaved } from '@/lib/use-saved'

export function Checklist() {
  const [stageName, setStageName] = useSaved('h1b-compass:stage', 'STEM OPT')
  const [saved, setSaved] = useSaved('h1b-compass:done', '')
  const done = new Set(saved.split(',').filter(Boolean))
  const stage = STAGES.find(s => s.name === stageName) ?? STAGES[2]
  const count = stage.steps.filter(s => done.has(s.id)).length

  function toggle(id: string) {
    const next = new Set(done)
    if (!next.delete(id)) next.add(id)
    setSaved([...next].join(','))
  }

  return (
    <section aria-labelledby="checklist">
      <h2 id="checklist">Your checklist</h2>
      <p className="mt-1 text-mute" aria-live="polite">{count} of {stage.steps.length} done. Saved in this browser only.</p>

      <div className="my-4 grid grid-cols-4" role="group" aria-label="Your current stage">
        {STAGES.map(({ name }) => (
          <button key={name} onClick={() => setStageName(name)} aria-pressed={name === stage.name} className="btn -ml-px whitespace-nowrap rounded-none px-1 text-sm first:ml-0">
            {name}
          </button>
        ))}
      </div>

      <ul>
        {stage.steps.map(({ id, text }) => (
          <li key={id} className="border-t border-line">
            <label className="flex cursor-pointer gap-3 py-3">
              <input type="checkbox" checked={done.has(id)} onChange={() => toggle(id)} className="mt-0.5 size-5 shrink-0 accent-link" />
              <span className={done.has(id) ? 'text-mute line-through' : ''}>{text}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="border-t border-line pt-3 text-sm">
        <a className="link" href={stage.source.url} target="_blank" rel="noopener noreferrer">{stage.source.label}</a>
      </p>
    </section>
  )
}

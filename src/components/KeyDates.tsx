import type { KeyDate } from '@/lib/policy/timeline'
import { formatDate } from '@/lib/format-date'

const LABELS = {
  upcoming: { effective: 'Takes effect', comments: 'Comments close' },
  recent: { effective: 'Took effect', comments: 'Comments closed' },
}

function Dates({ dates, when }: { dates: KeyDate[]; when: keyof typeof LABELS }) {
  return (
    <ol className="relative grid gap-6 before:absolute before:inset-y-2 before:left-[5px] before:w-0.5 before:bg-line">
      {dates.map(({ date, kind, title, url }) => (
        <li key={date + url} className="relative pl-8">
          <span aria-hidden className={`absolute left-0 top-1.5 size-3 rounded-full border-2 border-page ${when === 'upcoming' ? 'bg-mark' : 'bg-mute'}`} />
          <p><strong><time dateTime={date}>{formatDate(date)}</time></strong> <span className="text-mute">{LABELS[when][kind]}</span></p>
          <a className="link" href={url} target="_blank" rel="noopener noreferrer">{title}</a>
        </li>
      ))}
    </ol>
  )
}

interface KeyDatesProps {
  upcoming: KeyDate[]
  recent?: KeyDate[]
}

export function KeyDates({ upcoming, recent = [] }: KeyDatesProps) {
  return (
    <div className="grid gap-x-12 gap-y-8 bg-soft p-6 md:grid-cols-2">
      <section>
        <h2 className="mb-4">Coming up</h2>
        {upcoming.length > 0 ? <Dates dates={upcoming} when="upcoming" /> : <p className="text-mute">No dates are set right now.</p>}
      </section>
      {recent.length > 0 && (
        <section>
          <h2 className="mb-4">Recent</h2>
          <Dates dates={recent} when="recent" />
        </section>
      )}
    </div>
  )
}

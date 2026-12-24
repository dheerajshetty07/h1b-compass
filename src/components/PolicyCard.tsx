import { formatDate } from '@/lib/format-date'
import { TAG_LABELS, type PolicyTag } from '@/lib/policy/classify'

export interface Policy {
  id: string
  title: string
  type: string
  status: string
  publicationDate: string
  effectiveDate: string | null
  abstract: string | null
  officialUrl: string
  pdfUrl: string | null
  tags: string[]
  impactSummary: { bullets: string[] } | null
  fetchedAt: string
}

const TYPES: Record<string, string> = {
  RULE: 'Final rule',
  PRORULE: 'Proposed rule',
  NOTICE: 'Notice',
  PRESDOCU: 'Presidential document',
}

export function PolicyCard({ title, type, publicationDate, effectiveDate, abstract, officialUrl, pdfUrl, tags, impactSummary }: Policy) {
  const deadline = impactSummary?.bullets.join(' ').match(/Comment deadline: (\d{4}-\d{2}-\d{2})/)?.[1]

  return (
    <article className="grid gap-x-8 gap-y-2 border-t border-line py-6 sm:grid-cols-[9.5rem_1fr]">
      <div className="flex flex-wrap gap-x-3 sm:block">
        <p className="font-bold">{TYPES[type] ?? 'Document'}</p>
        <p className="text-mute"><time dateTime={publicationDate}>{formatDate(publicationDate)}</time></p>
      </div>
      <div className="min-w-0">
        <h3 className="text-lg leading-snug">
          <a className="link" href={officialUrl} target="_blank" rel="noopener noreferrer">{title}</a>
        </h3>
        {type === 'RULE' && effectiveDate && <p className="mt-1 font-semibold">Effective {formatDate(effectiveDate)}</p>}
        {type === 'PRORULE' && <p className="mt-1 font-semibold">Not in effect{deadline && `. Comment deadline ${formatDate(deadline)}`}</p>}
        {abstract && (
          <details className="group mt-2 max-w-[75ch]">
            {/* The start of the summary is visible, and opening it shows the rest */}
            <summary className="list-none [&::-webkit-details-marker]:hidden">
              <span className="line-clamp-2 group-open:line-clamp-none">{abstract}</span>
              <span className="link mt-1 inline-block py-1 text-sm font-semibold group-open:hidden">Read full summary</span>
              <span className="link mt-1 hidden py-1 text-sm font-semibold group-open:inline-block">Show less</span>
            </summary>
          </details>
        )}
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-mute">
          {tags.length > 0 && <span>{tags.map(tag => TAG_LABELS[tag as PolicyTag] ?? tag).join(', ')}</span>}
          {pdfUrl && <a className="link" href={pdfUrl} target="_blank" rel="noopener noreferrer">PDF<span className="sr-only"> of {title}</span></a>}
        </p>
      </div>
    </article>
  )
}

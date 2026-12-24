'use client'

import type { MatchResult, SocMatch } from '@/lib/soc/match'

export type SocMatchResponse = MatchResult & { jobTitle: string; source: { filingPeriod: string } }

interface SocMatchesProps {
  result: SocMatchResponse
  selected: string | null
  onSelect: (match: SocMatch) => void
}

const FEW_FILINGS = 20

// One sentence on how far to trust these results
function summary({ basis, matches, totalFilings, similarTitles, jobTitle, source }: SocMatchResponse) {
  if (basis === 'onet') return `Few or no H-1B filings use “${jobTitle}”. These occupations list it in O*NET, the Labor Department’s occupation database.`
  if (basis === 'similar') return `No exact match for “${jobTitle}”. These come from similar titles: ${similarTitles.join(', ')}.`

  const filed = `Based on ${totalFilings.toLocaleString('en-US')} certified H-1B filings with this title (${source.filingPeriod}).`
  if (totalFilings < FEW_FILINGS) return `${filed} That is a small sample, so treat it as a hint.`
  if (matches[0].share! < 50) return `${filed} Employers are split on this title, so choose the description closest to your duties.`
  return filed
}

export function SocMatches({ result, selected, onSelect }: SocMatchesProps) {
  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">{summary(result)}</p>

      <div className="space-y-3">
        {result.matches.map(match => {
          const isSelected = selected === match.socCode
          return (
            <button
              key={match.socCode}
              onClick={() => onSelect(match)}
              aria-pressed={isSelected}
              className={`w-full text-left p-4 rounded-xl border transition-all ${isSelected
                ? 'bg-[var(--accent-bg)] border-[var(--primary)] ring-1 ring-primary/20'
                : 'bg-[var(--secondary)] border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm text-primary">{match.socCode}</span>
                    {isSelected && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--accent-bg)] text-primary">SELECTED</span>
                    )}
                  </div>
                  <div className="font-medium mb-1 text-foreground">{match.title}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{match.description}</p>
                  {match.listedByOnet && match.share !== null && (
                    <p className="text-xs text-muted-foreground mt-1">Also listed under this title in O*NET</p>
                  )}
                </div>
                {match.share !== null && (
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold text-foreground">{match.share}%</div>
                    <div className="text-[10px] text-muted-foreground">of filings</div>
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground mt-4">
        This shows what employers filed, not which code is right for you. Your employer or attorney chooses the code from your actual duties.
      </p>
    </div>
  )
}

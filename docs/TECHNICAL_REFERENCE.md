# H1B Compass: technical reference

The [README](../README.md) covers features, and [setup and deployment](./SETUP.md) covers installation. This file covers what a maintainer needs after that.

## How a page gets its data

| Page | Data | When it is built |
|------|------|------------------|
| Dashboard `/` | Latest policies, key dates, example wages | Saved page, renewed after each refresh and at most hourly |
| Policy Radar `/policy-radar` | All policies. Filters run in the browser | Same |
| Data status `/data-status` | Import logs | Same |
| Wage Strategy `/wage-strategy` | `/api/soc-match`, then `/api/wages/compare` | In the browser. Title, area and salary live in the URL |
| Resources `/resources` | Static text | At build time |

If the database is down, visitors keep getting the last saved pages.

## Main files

| File | Purpose |
|------|---------|
| `src/lib/soc/` | Job title matching: `normalize.ts` (title keys), `match.ts` (ranking and evidence), `index.ts` (loads the index) |
| `src/lib/wages/` | `levels.ts` (levels and the February 2027 estimate), `compare.ts` (wages for several occupations), `url.ts` (share links) |
| `src/lib/policy/` | `load.ts` (cached queries), `classify.ts` (relevance, topics, summaries), `filter.ts`, `timeline.ts` |
| `src/lib/data-status/` | `load.ts` (import logs), `health.ts` (the rules for "up to date") |
| `src/lib/wages/areas.ts` | Search across 530 wage areas and 3,275 counties |
| `src/lib/stages.ts` | Checklist steps for each stage |
| `src/lib/ingest/` | `federal-register.ts`, `oflc-wages.ts`, `oews-wages.ts`, `xlsx.ts` (row-by-row spreadsheet reader), `normalize.ts` (parsing and sanity checks) |
| `src/data/title-index.json` | Job titles, occupation codes and filing counts. Built by `npm run build:titles` |
| `src/data/areas.json` | Wage areas and counties. Built by `npm run build:areas` |
| `src/app/globals.css` | Light and dark color tokens, shared component classes |
| `.github/workflows/checks.yml` | Lint, types, tests and a production build on every pull request |

## API

### `GET /api/soc-match?q=<job title>`

Matches a job title to occupation (SOC) codes, with the evidence for each. `POST` with `{ "jobTitle": "..." }` returns the same response. Titles can be up to 200 characters.

```json
{
  "jobTitle": "Data Analyst",
  "basis": "filings",
  "matches": [
    { "socCode": "15-2051", "title": "Data Scientists", "description": "...",
      "filings": 2389, "share": 74, "listedByOnet": true }
  ],
  "totalFilings": 3220,
  "similarTitles": [],
  "source": { "onetVersion": "31.1", "filingPeriod": "FY2026", "filings": 526718, "minFilings": 5 }
}
```

`basis` is `filings`, `onet`, `similar`, or `null` when nothing matches. `filings` and `share` are `null` unless the basis is `filings`.

### `GET /api/wages/compare?soc=15-2051&area=35620`

Yearly wage levels for up to 10 occupations (separated by commas) in one area.

```json
{
  "areaCode": "35620",
  "areaName": "New York-Newark-Jersey City, NY-NJ",
  "wageYear": 2026,
  "marketYear": 2024,
  "ruleAhead": true,
  "occupations": [
    { "socCode": "15-2051",
      "today": [87256, 115835, 144414, 172994],
      "estimated": [{ "wage": 105929, "atLeast": false }, "..."],
      "market": { "p10": 73920, "p25": 91990, "p50": 130710, "p75": 169420, "p90": 213130, "employment": 19810 } }
  ]
}
```

`estimated` is `null` when BLS has no data for the pair. `atLeast` marks an estimate that is only a minimum.

### `GET /api/refresh`

Refreshes Federal Register documents. Vercel Cron calls it daily at noon UTC with `Authorization: Bearer <CRON_SECRET>`. Returns 401 for a wrong secret and 503 if `CRON_SECRET` is not set. Documents are updated in place and nothing is deleted.

### `GET /api/status`

When each dataset was last checked and updated, as JSON.

## Database

| Table | Contents |
|-------|----------|
| `policy_documents` | Federal Register documents about H-1B, F-1, OPT and STEM OPT |
| `wages_oflc` | Prevailing wage levels I to IV by occupation and area (449,440 rows for 2026-27) |
| `wages_oews` | BLS wage percentiles by occupation and area (186,841 rows for May 2024) |
| `ingest_runs` | One row per import, with its result and record count |
| `data_refresh_log` | Latest state of each dataset |
| `occupations`, `soc_match_index`, `locations` | No longer used. Kept so that a schema update does not drop live tables |

Each wage import replaces the previous one in a single transaction, so a failed import keeps the old data. Implausible wages stop an import before anything is written.

## Upkeep

| Dataset | New data | What to do |
|---------|----------|------------|
| Policies | Daily | Nothing. Vercel Cron runs the refresh |
| Prevailing wages | July | Put the new ZIP in `data/oflc`, run `npm run seed -- oflc` and `npm run build:areas` |
| Market wages | Spring | Put the new ZIP in `data/oews`, run `npm run seed -- oews` |
| Job titles | Quarterly | Put the O*NET and LCA files in `data/onet` and `data/lca`, run `npm run build:titles`, commit the result |
| Packages | Monthly | Review the Dependabot pull request |

## Known limits

1. **February 2027 wages are estimates.** They can be well off for some jobs and areas. The Department of Labor sets the real numbers.
2. **BLS does not cover every pair.** About 40% of job and area pairs have market wages. The rest show today's levels only.
3. **Matches show what employers filed,** which can differ from the best code for a given job. Unusual titles fall back to similar titles and are less reliable.
4. **The wage tables are large.** Together they take about 400 MB, so check your database plan before loading a new year.

## Glossary

| Term | Meaning |
|------|---------|
| SOC code | Six-digit code for an occupation |
| OFLC | Office of Foreign Labor Certification, which publishes prevailing wages |
| OEWS | Occupational Employment and Wage Statistics, the BLS wage survey |
| LCA | Labor Condition Application, filed with the Labor Department for every H-1B job |
| MSA | Metropolitan Statistical Area |

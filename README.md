# H1B Compass

> Your H-1B Command Center -- Track policy changes, analyze prevailing wages, and plan your immigration strategy using verified government data.

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](https://www.prisma.io/)
[![Checks](https://github.com/dheerajshetty07/h1b-compass/actions/workflows/checks.yml/badge.svg)](https://github.com/dheerajshetty07/h1b-compass/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

**Live site:** <https://h1b-compass-sigma.vercel.app>

![Wage Strategy comparing a $130,000 Data Analyst salary in New York with today's wage levels and the February 2027 estimate](./docs/screenshots/wage-strategy.png)

## Executive Summary

An H-1B worker's wage level decides how many entries they get in the lottery, from one at Level I to four at Level IV. On February 9, 2027, a new federal rule raises the pay needed for each level, so the same salary can land in a lower one.

H1B Compass shows where a salary stands today and where it is likely to stand under the new rule. For example, $130,000 for a Data Analyst in New York is Level II today and an estimated Level I from February 9.

| What it does | Details |
|--------------|-----|
| **Finds the right occupation** | Matches job titles using 526,718 certified H-1B filings. The accepted occupation ranks first in 96% of 105 test cases, up from 67% |
| **Covers the whole country** | 449,440 official wage records across all 530 US wage areas |
| **Estimates the 2027 change** | Applies the new rule to 186,841 government market wage records, and labels every estimate |
| **Keeps up with policy** | Checks the Federal Register every day for H-1B, F-1 and OPT changes |

All data comes from public government sources, and no account is needed.

## Why It Was Built

The information behind an H-1B decision is public, but it is scattered. New rules are published in the Federal Register, official wage levels come from the Department of Labor, market wages come from the Bureau of Labor Statistics, and lottery guidance comes from USCIS. Each site has its own format and terms, and none of them shows what a rule change means for one person's salary.

H1B Compass brings these sources together in one place, so users can:

- **Estimate** where their salary stands today and under the new rule
- **Plan** their next steps, from F-1 to H-1B
- **Stay updated** on the latest rules, deadlines and policy changes

## Features

- **Wage Strategy** -- Enter a job title, place and salary to see your wage level today and an estimate under the rule that takes effect February 9, 2027. Covers all 530 US wage areas, and every comparison has a link you can share
- **Policy Radar** -- Federal Register documents about H-1B, F-1, OPT and STEM OPT, checked daily, with a timeline of effective dates and comment deadlines
- **Checklists** -- Steps for each stage from F-1 to H-1B, saved in your browser
- **Resources** -- Plain-language definitions, common questions and official links
- **Data status** -- Which period each dataset covers and when it was last updated
- Works on phones, by keyboard, and in light or dark mode

| Dashboard | Policy Radar in dark mode |
|-----------|---------------------------|
| ![Dashboard with a live wage example and a job search](./docs/screenshots/dashboard.png) | ![Policy Radar with a timeline of effective dates and comment deadlines](./docs/screenshots/policy-radar.png) |

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Styling:** Tailwind CSS v4
- **Deployment:** Vercel (with Cron for auto-refresh)
- **Checks:** GitHub Actions runs lint, types, tests and a production build on every pull request

## Architecture

``` mermaid

flowchart TD
    subgraph Client["Browser: Next.js App Router UI"]
        DASH["Dashboard<br/>example wages, key dates, checklist"]
        RADAR["Policy Radar<br/>timeline, filters, search"]
        WAGE["Wage Strategy<br/>job title, place, salary"]
        RES["Resources<br/>definitions, questions, links"]
        STAT["Data status<br/>coverage, last update"]
    end

    subgraph Server["Vercel: Next.js API routes"]
        API_SOC["POST /api/soc-match"]
        API_CMP["GET /api/wages/compare"]
        API_REF["GET /api/refresh"]
    end

    LIB["Business logic (src/lib)<br/>soc · wages · policy · areas"]
    INDEX["title-index.json<br/>job titles and occupation codes"]
    PRISMA["Prisma ORM (db.ts)"]

    DB[("PostgreSQL (Neon)<br/>policy_documents<br/>wages_oflc · wages_oews<br/>ingest_runs · data_refresh_log")]

    subgraph Sources["Free public data sources"]
        FR["Federal Register API<br/>REST, no key"]
        ONET["O*NET database<br/>ZIP of text files"]
        LCA["DOL H-1B filings (LCA)<br/>XLSX per quarter"]
        OFLC["DOL FLAG (OFLC)<br/>ZIP of CSV"]
        OEWS["BLS OEWS<br/>ZIP of XLSX"]
    end

    SEED["scripts/seed.ts<br/>npm run seed (local only)<br/>ingest modules"]
    CRON["Vercel Cron<br/>daily at noon UTC"]

    DASH & RADAR & STAT -->|"saved pages, renewed after each refresh"| PRISMA
    WAGE -->|"1. match job title"| API_SOC
    WAGE -->|"2. levels today + estimate"| API_CMP

    API_SOC & API_CMP & API_REF --> LIB
    LIB --> PRISMA --> DB

    CRON -->|"triggers"| API_REF
    API_REF <-->|"re-fetch policy documents"| FR

    FR & OFLC & OEWS -->|"initial load"| SEED
    ONET & LCA -->|"npm run build:titles"| INDEX
    INDEX --> LIB
    SEED -->|"bulk insert"| DB

```

## How job title matching works

Employers must put an occupation (SOC) code on every H-1B filing, and that code sets the wage levels. The matcher looks up a job title in this order:

1. **H-1B filings:** 526,718 certified filings from FY2026 show which codes employers used for that title. Results show the real share, such as "74% of filings".
2. **O*NET:** the job titles the Labor Department lists under each occupation.
3. **Similar titles:** clearly labeled as such, with no percentage.

If nothing is close enough, it says so. Seniority words are ignored because they affect the wage level, not the occupation.

| Check | Previous matcher | Current |
|-------|------------------|---------|
| Accepted occupation ranked first, 105 hand-written cases | 67% | 96% |
| Employer's own code ranked first, Q4 filings matched with Q1 to Q3 data | not measured | 64% |

The second figure has a natural limit: within Q4, the most common code for a title covers only about 68% of its filings. `npm test` fails if the first figure drops below 95%.

The index holds only job titles with at least 5 filings, occupation codes and counts. It contains no employer or personal data.

## How the February 2027 estimate works

A [final rule](https://www.federalregister.gov/d/2026-25225) moves the four wage levels to about the 34th, 52nd, 70th and 88th percentiles. The Department of Labor has not published the new wages yet, so the app estimates them:

1. Take the BLS wage percentiles (10th, 25th, 50th, 75th, 90th) for the same job and area.
2. Read the new percentiles between those points in a straight line.
3. If the result is below today's official wage, show today's wage as a minimum.

Estimates are always labeled, left out when BLS has no data, and stop once the rule is in effect. The same method run on the current percentiles came within about 2% (Level I) and 4% (Level IV) of the official 2025-26 wages in a typical case, but 5% of cases were 14% or more too low.

## Data Sources

All data comes from free, public government sources. No API keys required.

| Source | Type | URL |
|--------|------|-----|
| Federal Register | REST API | <https://www.federalregister.gov/api/v1> |
| DOL FLAG (OFLC) | ZIP download | <https://flag.dol.gov/wage-data/wage-data-downloads> |
| BLS OEWS | ZIP download | <https://www.bls.gov/oes/tables.htm> |
| O*NET Database | ZIP download | <https://www.onetcenter.org/database.html> |
| DOL H-1B filings (LCA disclosure data) | XLSX download | <https://www.dol.gov/agencies/eta/foreign-labor/performance> |

## Project Structure

```
h1b-compass/
  docs/                   # Handoff notes, technical reference, screenshots
  prisma/                 # Database schema
  scripts/                # Load data and rebuild the job title and area lists
  src/
    app/                  # Pages and API routes
      api/
        soc-match/        # GET/POST - Job title to occupation codes
        wages/compare/    # GET - Levels today and estimated
        refresh/          # GET/POST - Daily refresh (secured)
        status/           # GET - Data freshness
    components/           # React components, grouped by layout, home, wages and policy
    data/                 # Job title index and wage areas
    lib/
      data-status/        # Coverage and health of each dataset
      ingest/             # Federal Register, OFLC and OEWS imports
      policy/             # Policy loading, filters, timeline
      soc/                # Job title matching
      wages/              # Wage levels, estimates, area search
  tests/                  # Unit tests
  data/                   # Downloaded source files (not committed)
```

## Documentation

- [Handoff](./docs/HANDOFF.md): current state, open items and how to work on the project
- [Technical reference](./docs/TECHNICAL_REFERENCE.md): API responses, database schema and yearly upkeep

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/wages/compare` | GET | Wage levels today and estimated (`?soc=15-1252,15-2051&area=35620`, up to 10 codes) |
| `/api/soc-match` | GET, POST | Match a job title (`?q=` or `{ "jobTitle" }`) to SOC codes, with evidence |
| `/api/refresh` | GET, POST | Refresh Federal Register data (needs the `CRON_SECRET` bearer token) |
| `/api/status` | GET | Check when each dataset was last updated |

## Disclaimer

This tool is for informational purposes only and does not constitute legal advice. Always consult a qualified immigration attorney for guidance on your specific situation.

## License

[MIT](./LICENSE)

Job titles and descriptions come from the [O*NET 31.1 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and modified for matching. O*NET is a trademark of USDOL/ETA, which has not approved or endorsed this project. Other data comes from U.S. government publications.

## Author

Designed and developed by Dheeraj Shetty: [GitHub](https://github.com/dheerajshetty07), [LinkedIn](https://www.linkedin.com/in/dheerajshetty-analytics/)

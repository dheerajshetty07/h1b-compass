# H1B Compass

> Your H-1B Command Center -- Track policy changes, analyze prevailing wages, and plan your immigration strategy using verified government data.

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/license-Private-green)]()

---

## Features

- **Policy Radar** -- Daily tracking of Federal Register documents related to H-1B, F-1, OPT, and STEM OPT. Auto-refreshes daily via Vercel Cron.
- **Wage Strategy** -- Title-first SOC code matching, OFLC prevailing wage lookup, BLS OEWS market wage comparison, and selection weight simulator
- **Selection Simulator** -- Visualizes the wage-based H-1B selection weight system (effective Feb 27, 2026)
- **Resource Library** -- Curated official government links, key definitions, and FAQs

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Styling:** Tailwind CSS v4
- **Deployment:** Vercel (with Cron for auto-refresh)

## Architecture

``` mermaid

flowchart TD
    subgraph Client["Browser: Next.js App Router UI"]
        DASH["Dashboard<br/>latest policies, stage checklist"]
        RADAR["Policy Radar<br/>filters + search"]
        WAGE["Wage Strategy<br/>job title, metro, work arrangement"]
        RES["Resource Library<br/>official links, definitions, FAQs"]
    end

    subgraph Server["Vercel: Next.js API routes"]
        API_POL["GET /api/policies"]
        API_SOC["POST /api/soc-match"]
        API_WAGE["GET /api/wages"]
        API_SIM["POST /api/simulate"]
        API_REF["GET /api/refresh"]
    end

    LIB["Business logic (src/lib)<br/>soc · selection-simulator · locations"]
    INDEX["title-index.json<br/>job titles and occupation codes"]
    PRISMA["Prisma ORM (db.ts)"]

    DB[("PostgreSQL (Neon)<br/>policy_document<br/>wages_oflc · wages_oews · ingest_run · data_refresh_log")]

    subgraph Sources["Free public data sources"]
        FR["Federal Register API<br/>REST, no key"]
        ONET["O*NET database<br/>ZIP of text files"]
        LCA["DOL H-1B filings (LCA)<br/>XLSX per quarter"]
        OFLC["DOL FLAG (OFLC)<br/>ZIP of CSV"]
        OEWS["BLS OEWS<br/>ZIP of XLSX"]
    end

    SEED["scripts/seed.ts<br/>npm run seed (local only)<br/>ingest modules"]
    CRON["Vercel Cron<br/>daily at noon UTC"]

    DASH & RADAR -->|"saved pages, renewed after each refresh"| PRISMA
    WAGE -->|"1. match job title"| API_SOC
    WAGE -->|"2. prevailing + market wages"| API_WAGE
    WAGE -->|"3. selection weight"| API_SIM

    API_POL & API_SOC & API_WAGE & API_SIM & API_REF --> LIB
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

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- PostgreSQL database (Neon, Supabase, or similar)

### Installation

```bash
# Clone the repository
git clone https://github.com/dheerajshetty07/h1b-compass.git
cd h1b-compass

# Install dependencies
npm install

# Set up environment variables
# Copy .env.example to .env and set your DATABASE_URL

# Set up the database
npx prisma db push

# Seed the database (see Data Sources below)
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Data Sources

All data comes from free, public government sources. No API keys required.

| Source | Type | URL |
|--------|------|-----|
| Federal Register | REST API | <https://www.federalregister.gov/api/v1> |
| DOL FLAG (OFLC) | ZIP download | <https://flag.dol.gov/wage-data/wage-data-downloads> |
| BLS OEWS | ZIP download | <https://www.bls.gov/oes/tables.htm> |
| O*NET Database | ZIP download | <https://www.onetcenter.org/database.html> |
| DOL H-1B filings (LCA disclosure data) | XLSX download | <https://www.dol.gov/agencies/eta/foreign-labor/performance> |

### Seeding Data

Place the downloaded files in the following directories, then run `npm run seed`:

```
data/
  onet/    -- O*NET text database ZIP (e.g., db_31_1_text.zip)
  lca/     -- H-1B filing data (e.g., LCA_Disclosure_Data_FY2026_Q1.xlsx)
  oflc/    -- OFLC Wage ZIP (e.g., OFLC_Wages_2026-27.zip)
  oews/    -- OEWS MSA ZIP (e.g., oesm24ma.zip)
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run seed` | Load all datasets |
| `npm run seed -- policies oflc` | Load only the named datasets (`policies`, `oflc`, `oews`) |
| `npm run build:titles` | Rebuild the job title index from `data/onet` and `data/lca` |
| `npm test` | Run tests |
| `npm run lint` | Run ESLint |

## Project Structure

```
h1b-compass/
  src/
    app/                  # Next.js App Router
      api/                # API routes
        policies/         # GET - Query Federal Register documents
        wages/            # GET - Lookup OFLC + OEWS wages
        soc-match/        # POST/GET - SOC code matching
        simulate/         # POST - Selection weight simulation
        refresh/          # GET/POST - Daily refresh (secured)
        status/           # GET - Data freshness
      policy-radar/       # Policy tracking page
      wage-strategy/      # Wage analysis page
      resources/          # Resource library page
    components/           # React components
    lib/                  # Shared libraries
      ingest/             # Data ingestion modules (OFLC, OEWS, Federal Register)
      soc/                # Job title matching
      locations.ts        # US metro area lookup
      selection-simulator.ts  # Selection weight calculations
  prisma/                 # Database schema
  scripts/                # Seed and utility scripts
  data/                   # Data files (not committed)
```

See [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) for the complete architecture reference.

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repo to Vercel
2. Set up a managed PostgreSQL (Neon, Supabase, or PlanetScale)
3. Add `DATABASE_URL` to Vercel environment variables
4. Create the tables and load the data: `DATABASE_URL="your-url" npx prisma db push`, then `DATABASE_URL="your-url" npm run seed`
5. Deploy -- Vercel auto-detects Next.js. The build reads policies from the database, so it needs step 4 first

### Auto-Refresh

The app includes a `/api/refresh` endpoint with Vercel Cron configured to run daily at noon UTC. Vercel sends `CRON_SECRET` with each call. Documents are updated in place, so a failed run never empties the feed.

The Dashboard and Policy Radar are served as saved pages with the policies already in them. A successful refresh marks them out of date, and visitors keep getting the saved copy until the new one is ready, even if the database is down.

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `CRON_SECRET` | Protects `/api/refresh`. Without it, the daily refresh stays disabled | Yes, in production |

```
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
```

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/policies` | GET | Query Federal Register documents with filters |
| `/api/wages` | GET | Lookup OFLC prevailing wages + BLS OEWS market wages |
| `/api/soc-match` | GET, POST | Match a job title (`?q=` or `{ "jobTitle" }`) to SOC codes, with evidence |
| `/api/simulate` | POST | Simulate H-1B selection weight based on salary |
| `/api/refresh` | GET, POST | Refresh Federal Register data (needs the `CRON_SECRET` bearer token) |
| `/api/status` | GET | Check when each dataset was last updated |

## Disclaimer

This tool is for informational purposes only and does not constitute legal advice. Always consult a qualified immigration attorney for guidance on your specific situation.

## License

Private. All rights reserved.

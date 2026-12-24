# Setup and deployment

## Prerequisites

- Node.js 24
- npm
- PostgreSQL database (Neon, Supabase, or similar)

## Installation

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

# Seed the database (see Loading Data below)
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Loading Data

Download the files listed under [Data Sources](../README.md#data-sources). Place them in the following directories, then run `npm run seed`:

```
data/
  onet/    -- O*NET text database ZIP (e.g., db_31_1_text.zip)
  lca/     -- H-1B filing data (e.g., LCA_Disclosure_Data_FY2026_Q1.xlsx)
  oflc/    -- OFLC Wage ZIP (e.g., OFLC_Wages_2026-27.zip)
  oews/    -- OEWS metro and nonmetro ZIP (e.g., oesm24ma.zip)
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
| `npm run build:areas` | Rebuild the list of wage areas from `data/oflc` |
| `npm test` | Run tests |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check types |

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repo to Vercel
2. Set up a managed PostgreSQL (Neon, Supabase, or PlanetScale)
3. Add `DATABASE_URL` to Vercel environment variables
4. Create the tables and load the data: `DATABASE_URL="your-url" npx prisma db push`, then `DATABASE_URL="your-url" npm run seed`
5. Deploy -- Vercel auto-detects Next.js. The build reads policies from the database, so it needs step 4 first

### Auto-Refresh

The app includes a `/api/refresh` endpoint with Vercel Cron configured to run daily at noon UTC. Vercel sends `CRON_SECRET` with each call. Documents are updated in place, so a failed run never empties the feed.

The Dashboard, Policy Radar and Data status are served as saved pages with the policies already in them. A successful refresh marks them out of date, and visitors keep getting the saved copy until the new one is ready, even if the database is down.

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `CRON_SECRET` | Protects `/api/refresh`. Without it, the daily refresh stays disabled | Yes, in production |

```
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
```

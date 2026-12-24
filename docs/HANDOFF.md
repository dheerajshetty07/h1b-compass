# Handoff

Where the project stands and what is next. Update this file whenever either changes.

**Last updated:** December 24, 2026

## Current state

- **Live site:** <https://h1b-compass-sigma.vercel.app>. Merging to `master` deploys it.
- **Data in the live database:** 2026-27 prevailing wages (449,440 rows), May 2024 BLS wages (186,841 rows), 111 policy documents. The [data status page](https://h1b-compass-sigma.vercel.app/data-status) shows the latest.
- **Daily refresh:** Vercel Cron calls `/api/refresh` at noon UTC, using `CRON_SECRET` from the Vercel project settings.

## Done

| Phase | What it covered |
|-------|-----------------|
| 1 | Correct wage and policy data, a safe import pipeline, a protected refresh |
| 2 | Job title matching based on real H-1B filings |
| 3 | Saved pages, so policies load with the page |
| 4 | New design, February 2027 estimates, all 530 wage areas, timeline, checklists |
| 5 | MIT license, automatic checks, package updates, data status page, tidier repository |

## Open items

1. **Confirm the daily refresh.** Its first scheduled run is December 24, 2026 at noon UTC. "Last checked" on the data status page should then change every day.
2. **Shrink `wages_oflc` before July 2027.** The database is at 442 MB, and this table takes 297 MB because it repeats area names on every row. The next wage year may not fit on a small database plan.
3. **Drop the unused tables** `occupations`, `soc_match_index` and `locations`. This changes the live database, so back it up first.
4. **Load the May 2025 BLS wages.** BLS blocks scripted downloads, so get the file in a browser.
5. **Upgrade major package versions by hand.** Prisma 7 and TypeScript 7 both failed the automatic checks in December 2026. Dependabot only opens small updates.
6. **After February 9, 2027:** load the new official wages once the Department of Labor publishes them. Estimates stop on their own.

## Working on it

1. Branch from `master` and open a pull request. GitHub runs lint, types, tests and a build.
2. Check the Vercel preview, then merge.
3. `npm run seed` writes to whatever `DATABASE_URL` points at. Check `.env` first, because it may be the live database.

See [setup and deployment](./SETUP.md) for installation and commands, and the [technical reference](./TECHNICAL_REFERENCE.md) for the API, database and yearly upkeep.

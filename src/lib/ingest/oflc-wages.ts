// src/lib/ingest/oflc-wages.ts
// OFLC Prevailing Wage data parser
// Source: https://flag.dol.gov/wage-data/wage-data-downloads
// Handles the OFLC_Wages ZIP (CSV format)

import { prisma } from '../db'
import path from 'path'
import AdmZip from 'adm-zip'
import { parse } from 'csv-parse/sync'
import { assertPlausibleWages, normalizeOflcRow, parseGeography, type OflcWageRow } from './normalize'

// Parse OFLC ZIP file (contains CSV files)
export async function parseOflcZip(zipPath: string): Promise<{
  wages: Array<OflcWageRow & { areaType: string; areaName: string; state: string; wageYear: number }>
  wageYear: number
}> {
  console.log(`Extracting OFLC ZIP: ${zipPath}`)
  const zip = new AdmZip(zipPath)
  const zipEntries = zip.getEntries()

  // Find the wage data CSV (ALC_Export.csv) and Geography CSV
  const alcEntry = zipEntries.find(e =>
    !e.isDirectory && e.entryName.toLowerCase().includes('alc_export') && e.entryName.toLowerCase().endsWith('.csv')
  )
  const geoEntry = zipEntries.find(e =>
    !e.isDirectory && e.entryName.toLowerCase().includes('geography') && e.entryName.toLowerCase().endsWith('.csv')
  )

  if (!alcEntry) throw new Error('Could not find ALC_Export.csv in ZIP')

  // Parse wage data
  const alcContent = alcEntry.getData().toString('utf8')
  const alcRows = parse(alcContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  })

  console.log(`Found ${alcRows.length} wage records in ALC_Export.csv`)

  // Parse geography data to get area names
  const geoMap = new Map<string, { name: string; state: string; type: string }>()
  if (geoEntry) {
    const geoContent = geoEntry.getData().toString('utf8')
    const geoRows = parse(geoContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    })

    // Deduplicate: keep first occurrence of each area code
    for (const row of geoRows as Array<Record<string, string>>) {
      const area = (row['Area'] || '').trim()
      if (area && !geoMap.has(area)) {
        const name = (row['AreaName'] || '').trim()
        const { areaType, state } = parseGeography(name, (row['StateAb'] || '').trim())
        geoMap.set(area, { name, state, type: areaType })
      }
    }
    console.log(`Found ${geoMap.size} unique geography entries`)
  }

  // Detect wage year from filename
  const yearMatch = path.basename(zipPath).match(/(\d{4})/)
  const wageYear = yearMatch ? parseInt(yearMatch[1]) : new Date().getFullYear()

  const wages = (alcRows as Array<Record<string, string>>)
    .filter((row) => {
      // Only keep detailed occupations (not broad/major groups)
      const socCode = (row['SocCode'] || '').trim()
      // OFLC uses format like "15-1252" - we want detailed codes (has all digits after dash)
      return socCode && socCode.includes('-') && socCode.split('-')[1]?.length >= 4
    })
    .map(row => {
      const wage = normalizeOflcRow(row)
      const geo = geoMap.get(wage.areaCode)
      return {
        ...wage,
        areaType: geo?.type || 'unknown',
        areaName: geo?.name || wage.areaCode,
        state: geo?.state || '',
        wageYear,
      }
    })

  assertPlausibleWages(wages)
  return { wages, wageYear }
}

// Main ingestion function
export async function ingestOflcWages(filePath: string): Promise<{
  success: boolean
  recordCount: number
  ingestRunId: string
  wageYear: number
}> {
  const ingestRun = await prisma.ingestRun.create({
    data: {
      dataset: 'oflc_wages',
      sourceUrl: 'https://flag.dol.gov/wage-data/wage-data-downloads',
      status: 'running'
    }
  })

  try {
    const { wages, wageYear } = await parseOflcZip(filePath)
    console.log(`Parsed ${wages.length} OFLC wage records for year ${wageYear}`)

    // Swap old for new in one transaction, so a failed import keeps the old data
    const BATCH_SIZE = 5000
    await prisma.$transaction(async tx => {
      await tx.wagesOflc.deleteMany({})
      for (let i = 0; i < wages.length; i += BATCH_SIZE) {
        const batch = wages.slice(i, i + BATCH_SIZE)
        await tx.wagesOflc.createMany({ data: batch.map(w => ({ ...w, ingestRunId: ingestRun.id })) })
        if (i % 50000 === 0) console.log(`Inserted ${i + batch.length}/${wages.length} wage records`)
      }
    }, { maxWait: 10_000, timeout: 20 * 60_000 })

    // Update refresh log
    await prisma.dataRefreshLog.upsert({
      where: { dataset: 'oflc_wages' },
      update: {
        lastChecked: new Date(),
        lastUpdated: new Date(),
        version: wageYear.toString(),
        status: 'success'
      },
      create: {
        dataset: 'oflc_wages',
        lastChecked: new Date(),
        lastUpdated: new Date(),
        version: wageYear.toString(),
        status: 'success'
      }
    })

    await prisma.ingestRun.update({
      where: { id: ingestRun.id },
      data: {
        status: 'success',
        completedAt: new Date(),
        recordCount: wages.length,
        version: wageYear.toString()
      }
    })

    return { success: true, recordCount: wages.length, ingestRunId: ingestRun.id, wageYear }

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'

    await prisma.ingestRun.update({
      where: { id: ingestRun.id },
      data: {
        status: 'failed',
        completedAt: new Date(),
        errorMessage: errorMsg
      }
    })

    throw error
  }
}

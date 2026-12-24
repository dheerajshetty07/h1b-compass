// scripts/seed.ts
import 'dotenv/config'
import { prisma } from '../src/lib/db'
import { ingestFederalRegister } from '../src/lib/ingest/federal-register'
import { ingestOflcWages } from '../src/lib/ingest/oflc-wages'
import { ingestOewsWages } from '../src/lib/ingest/oews-wages'
import { ingestOnet, seedDemoOccupations } from '../src/lib/ingest/onet'
import fs from 'fs'
import path from 'path'

// Usage: npm run seed                  loads everything
//        npm run seed -- policies oflc loads only the named datasets
const DATASETS = ['onet', 'policies', 'oflc', 'oews']
const requested = process.argv.slice(2)
const wants = (dataset: string) => requested.length === 0 || requested.includes(dataset)

function fail(message: string, error: unknown) {
    console.error(message, error)
    process.exitCode = 1
}

async function main() {
    const unknown = requested.filter(d => !DATASETS.includes(d))
    if (unknown.length > 0) throw new Error(`Unknown dataset: ${unknown.join(', ')}. Use ${DATASETS.join(', ')}.`)

    console.log('🌱 Starting database seed...')
    if (wants('onet')) await seedOnet()
    if (wants('policies')) await seedPolicies()
    if (wants('oflc')) await seedOflc()
    if (wants('oews')) await seedOews()
    console.log(process.exitCode ? '\n❌ Seeding finished with errors.' : '\n✅ Seeding process completed.')
}

async function seedOnet() {
    // Seed O*NET Occupations (required for SOC matching)
    console.log('\n--- O*NET Occupation Data ---')
    const onetDir = path.join(process.cwd(), 'data', 'onet')
    if (fs.existsSync(onetDir)) {
    const files = fs.readdirSync(onetDir).filter(f => f.endsWith('.zip'))
    if (files.length > 0) {
            for (const file of files) {
                console.log(`Processing O*NET data: ${file}`)
                try {
                    const result = await ingestOnet(path.join(onetDir, file))
                    console.log(`✅ O*NET (${result.version}): Processed ${result.recordCount} occupations`)
                } catch (error) {
                    fail(`❌ O*NET Ingestion Failed for ${file}:`, error)
                }
            }
        } else {
            console.log('⚠️ No .xlsx files found in data/onet. Seeding demo occupations.')
            await seedDemoOccupations()
        }
    } else {
        console.log('⚠️ data/onet directory not found. Creating it and seeding demo occupations.')
        fs.mkdirSync(onetDir, { recursive: true })
        await seedDemoOccupations()
    }
}

async function seedPolicies() {
    // Ingest Federal Register Data (API)
    console.log('\n--- Federal Register Ingestion ---')
    try {
        const frResult = await ingestFederalRegister()
        console.log(`✅ Federal Register: Processed ${frResult.recordCount} documents`)
    } catch (error) {
        fail('❌ Federal Register Ingestion Failed:', error)
    }
}

async function seedOflc() {
    // Check for OFLC Wage Data
    console.log('\n--- OFLC Wage Data Ingestion ---')
    const oflcDir = path.join(process.cwd(), 'data', 'oflc')
    if (fs.existsSync(oflcDir)) {
        // Each import replaces the last, so load only the newest file
        const files = fs.readdirSync(oflcDir).filter(f => f.endsWith('.zip')).sort().slice(-1)
        if (files.length > 0) {
            for (const file of files) {
                console.log(`Processing OFLC data: ${file}`)
                try {
                    const result = await ingestOflcWages(path.join(oflcDir, file))
                    console.log(`✅ OFLC Wages (${result.wageYear}): Processed ${result.recordCount} records`)
                } catch (error) {
                    fail(`❌ OFLC Ingestion Failed for ${file}:`, error)
                }
            }
        } else {
            console.log('⚠️ No .zip files found in data/oflc. Skipping OFLC ingestion.')
            console.log('👉 Download wage data from https://flag.dol.gov/wage-data/wage-data-downloads')
        }
    } else {
        console.log('⚠️ data/oflc directory not found. Creating it...')
        fs.mkdirSync(oflcDir, { recursive: true })
        console.log('👉 Please place OFLC wage ZIP files in data/oflc')
    }
}

async function seedOews() {
    // Check for OEWS Wage Data
    console.log('\n--- OEWS Wage Data Ingestion ---')
    const oewsDir = path.join(process.cwd(), 'data', 'oews')
    if (fs.existsSync(oewsDir)) {
        // Check for ZIP files first (need to extract)
        const zipFiles = fs.readdirSync(oewsDir).filter(f => f.endsWith('.zip')).sort().slice(-1)
        const xlsxFiles = fs.readdirSync(oewsDir).filter(f => f.endsWith('.xlsx'))

        if (zipFiles.length > 0) {
            for (const file of zipFiles) {
                console.log(`Processing OEWS data: ${file}`)
                try {
                    const result = await ingestOewsWages(path.join(oewsDir, file))
                    console.log(`✅ OEWS Wages (${result.year}): Processed ${result.recordCount} records`)
                } catch (error) {
                    fail(`❌ OEWS Ingestion Failed for ${file}:`, error)
                }
            }
        } else if (xlsxFiles.length > 0) {
            for (const file of xlsxFiles) {
                console.log(`Processing OEWS data: ${file}`)
                try {
                    const result = await ingestOewsWages(path.join(oewsDir, file))
                    console.log(`✅ OEWS Wages (${result.year}): Processed ${result.recordCount} records`)
                } catch (error) {
                    fail(`❌ OEWS Ingestion Failed for ${file}:`, error)
                }
            }
        } else {
            console.log('⚠️ No .zip or .xlsx files found in data/oews. Skipping OEWS ingestion.')
            console.log('👉 Download OEWS data from https://www.bls.gov/oes/tables.htm')
        }
    } else {
        console.log('⚠️ data/oews directory not found. Creating it...')
        fs.mkdirSync(oewsDir, { recursive: true })
        console.log('👉 Please place OEWS Excel files in data/oews')
    }

}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

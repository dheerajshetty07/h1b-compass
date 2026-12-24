// src/lib/ingest/federal-register.ts
// Federal Register API client: search, filter for relevance, upsert.
// Source: https://www.federalregister.gov/developers/documentation/api/v1

import type { Prisma } from '@prisma/client'
import { prisma } from '../db'
import { generateTags, impactBullets, isRelevant, normalizeType, statusForType } from '../policy/classify'

const DATASET = 'federal_register'
const FR_API_BASE = 'https://www.federalregister.gov/api/v1'
const EARLIEST_DATE = '2016-01-01'
const MAX_PAGES = 5
const MAX_ATTEMPTS = 3

// The API does not treat "A OR B OR C" as alternatives, so run one search per phrase.
const SEARCH_TERMS = [
    '"H-1B"',
    '"optional practical training"',
    '"F-1" nonimmigrant students',
    '"specialty occupation"',
    '"prevailing wage" "permanent labor certification"',
]
const DOCUMENT_TYPES = ['RULE', 'PRORULE', 'PRESDOCU', 'NOTICE']
const FIELDS = [
    'document_number', 'title', 'type', 'abstract', 'publication_date', 'effective_on',
    'comments_close_on', 'html_url', 'pdf_url', 'agencies',
]

export interface FRDocument {
    document_number: string
    title: string
    type: string
    abstract: string | null
    publication_date: string
    effective_on: string | null
    comments_close_on: string | null
    html_url: string
    pdf_url: string | null
    agencies: { name?: string; raw_name?: string }[]
}

interface FRApiResponse {
    results?: FRDocument[]
    next_page_url?: string | null
}

function searchUrl(term: string): string {
    const params = new URLSearchParams({
        'conditions[term]': term,
        'conditions[publication_date][gte]': EARLIEST_DATE,
        per_page: '100',
        order: 'newest',
    })
    DOCUMENT_TYPES.forEach(type => params.append('conditions[type][]', type))
    FIELDS.forEach(field => params.append('fields[]', field))
    return `${FR_API_BASE}/documents.json?${params}`
}

async function fetchPage(url: string): Promise<FRApiResponse> {
    for (let attempt = 1; ; attempt++) {
        const response = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: 'no-store' })
        if (response.ok) return response.json()
        const retryable = response.status === 429 || response.status >= 500
        if (!retryable || attempt === MAX_ATTEMPTS) {
            throw new Error(`Federal Register API error: ${response.status}`)
        }
        await new Promise(resolve => setTimeout(resolve, attempt * 2000))
    }
}

async function searchDocuments(term: string): Promise<FRDocument[]> {
    const documents: FRDocument[] = []
    let url: string | null | undefined = searchUrl(term)
    for (let page = 0; url && page < MAX_PAGES; page++) {
        const data: FRApiResponse = await fetchPage(url)
        documents.push(...(data.results ?? []))
        url = data.next_page_url
    }
    return documents
}

export async function fetchRelevantDocuments(): Promise<FRDocument[]> {
    const byNumber = new Map<string, FRDocument>()
    // One search at a time, to stay polite to a free public API.
    for (const term of SEARCH_TERMS) {
        for (const doc of await searchDocuments(term)) byNumber.set(doc.document_number, doc)
    }
    const relevant = [...byNumber.values()].filter(isRelevant)
    console.log(`Federal Register: ${byNumber.size} documents found, ${relevant.length} relevant`)
    if (relevant.length === 0) throw new Error('Federal Register search returned no relevant documents')
    return relevant
}

function toRecord(doc: FRDocument, ingestRunId: string) {
    const type = normalizeType(doc.type)
    return {
        source: 'federalregister',
        title: doc.title,
        type,
        status: statusForType(type),
        agencyNames: (doc.agencies ?? []).map(a => a.name || a.raw_name || '').join(','),
        publicationDate: new Date(doc.publication_date),
        effectiveDate: doc.effective_on ? new Date(doc.effective_on) : null,
        abstract: doc.abstract,
        officialUrl: doc.html_url,
        pdfUrl: doc.pdf_url,
        tags: generateTags(doc).join(','),
        impactSummary: JSON.stringify({ bullets: impactBullets(doc) }),
        fetchedAt: new Date(),
        ingestRunId,
    } satisfies Prisma.PolicyDocumentUncheckedCreateInput
}

// Existing documents are updated in place. Nothing is deleted, so a failed run leaves the feed intact.
export async function ingestFederalRegister(): Promise<{
    success: boolean
    recordCount: number
    ingestRunId: string
}> {
    const run = await prisma.ingestRun.create({
        data: { dataset: DATASET, sourceUrl: FR_API_BASE, status: 'running' },
    })

    try {
        const documents = await fetchRelevantDocuments()
        const now = new Date()
        const log = { lastChecked: now, lastUpdated: now, status: 'success', errorMessage: null }

        await prisma.$transaction([
            ...documents.map(doc => {
                const record = toRecord(doc, run.id)
                return prisma.policyDocument.upsert({
                    where: { docNumber: doc.document_number },
                    update: record,
                    create: { ...record, docNumber: doc.document_number },
                })
            }),
            prisma.dataRefreshLog.upsert({
                where: { dataset: DATASET },
                update: log,
                create: { dataset: DATASET, ...log },
            }),
            prisma.ingestRun.update({
                where: { id: run.id },
                data: { status: 'success', completedAt: now, recordCount: documents.length },
            }),
        ])

        return { success: true, recordCount: documents.length, ingestRunId: run.id }
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        const failedAt = new Date()
        await prisma.ingestRun.update({
            where: { id: run.id },
            data: { status: 'failed', completedAt: failedAt, errorMessage },
        })
        // Keep lastUpdated, so the site still reports when the data was last good.
        await prisma.dataRefreshLog.updateMany({
            where: { dataset: DATASET },
            data: { lastChecked: failedAt, status: 'failed', errorMessage },
        })
        throw error
    }
}

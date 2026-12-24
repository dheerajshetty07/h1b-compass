// src/app/api/policies/route.ts
// Policy Documents API - Federal Register + USCIS links
// Returns paginated policies with source provenance

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { buildPolicyQuery } from '@/lib/policy/query'

export async function GET(request: NextRequest) {
    const { where, page, limit } = buildPolicyQuery(request.nextUrl.searchParams)

    try {
        // Get policies with pagination
        const [policies, total, lastRefresh] = await Promise.all([
            prisma.policyDocument.findMany({
                where,
                orderBy: { publicationDate: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    ingestRun: {
                        select: {
                            startedAt: true,
                            sourceUrl: true
                        }
                    }
                }
            }),
            prisma.policyDocument.count({ where }),
            prisma.dataRefreshLog.findUnique({
                where: { dataset: 'federal_register' },
                select: { lastUpdated: true, status: true }
            })
        ])

        // Transform for response with provenance
        const items = policies.map(p => ({
            id: p.id,
            source: p.source,
            docNumber: p.docNumber,
            title: p.title,
            type: p.type,
            status: p.status,
            agencyNames: p.agencyNames.split(','),
            publicationDate: p.publicationDate.toISOString().split('T')[0],
            effectiveDate: p.effectiveDate?.toISOString().split('T')[0] || null,
            abstract: p.abstract,
            officialUrl: p.officialUrl,
            pdfUrl: p.pdfUrl,
            tags: p.tags ? p.tags.split(',') : [],
            impactSummary: p.impactSummary ? JSON.parse(p.impactSummary) : null,
            // Provenance info
            fetchedAt: p.fetchedAt.toISOString(),
            sourceUrl: p.ingestRun?.sourceUrl || 'https://www.federalregister.gov'
        }))

        return NextResponse.json({
            items,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            },
            meta: {
                lastUpdated: lastRefresh?.lastUpdated?.toISOString() || null,
                status: lastRefresh?.status || 'unknown',
                sourceUrl: 'https://www.federalregister.gov/api/v1/documents'
            }
        })

    } catch (error) {
        console.error('Policy API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch policies' },
            { status: 500 }
        )
    }
}

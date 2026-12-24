import type { Prisma } from '@prisma/client'

function positiveInt(value: string | null, fallback: number): number {
    const n = Number(value)
    return Number.isInteger(n) && n > 0 ? n : fallback
}

function validDate(value: string | null): Date | undefined {
    if (!value) return undefined
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? undefined : date
}

// Tags are stored as CSV, so match whole entries: "opt" must not match "stem_opt".
function hasTag(tag: string): Prisma.PolicyDocumentWhereInput[] {
    return [
        { tags: tag },
        { tags: { startsWith: `${tag},` } },
        { tags: { endsWith: `,${tag}` } },
        { tags: { contains: `,${tag},` } },
    ]
}

export function buildPolicyQuery(params: URLSearchParams) {
    const where: Prisma.PolicyDocumentWhereInput = {}
    const and: Prisma.PolicyDocumentWhereInput[] = []

    const search = params.get('search')?.trim()
    if (search) {
        and.push({
            OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { abstract: { contains: search, mode: 'insensitive' } },
            ],
        })
    }

    const tags = params.get('tags')?.split(',').filter(Boolean) ?? []
    if (tags.length > 0) and.push({ OR: tags.flatMap(hasTag) })
    if (and.length > 0) where.AND = and

    const type = params.get('type')
    if (type && type !== 'all') where.type = type

    const status = params.get('status')
    if (status) where.status = status

    const gte = validDate(params.get('dateFrom'))
    const lte = validDate(params.get('dateTo'))
    if (gte || lte) where.publicationDate = { gte, lte }

    return {
        where,
        page: positiveInt(params.get('page'), 1),
        limit: Math.min(positiveInt(params.get('limit'), 20), 50),
    }
}

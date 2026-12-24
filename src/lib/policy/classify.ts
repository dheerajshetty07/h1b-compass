// Pure rules that decide which Federal Register documents we keep and how we label them.

export type PolicyType = 'RULE' | 'PRORULE' | 'NOTICE' | 'PRESDOCU' | 'OTHER'

interface TextFields {
    title: string
    abstract: string | null
}

// The API filters by code (RULE) but returns labels ("Rule").
const TYPE_BY_LABEL: Record<string, PolicyType> = {
    'rule': 'RULE',
    'proposed rule': 'PRORULE',
    'notice': 'NOTICE',
    'presidential document': 'PRESDOCU',
}

export function normalizeType(label: string): PolicyType {
    return TYPE_BY_LABEL[label.toLowerCase()] ?? 'OTHER'
}

export function statusForType(type: PolicyType): string {
    switch (type) {
        case 'RULE': return 'final'
        case 'PRORULE': return 'proposed'
        case 'NOTICE': return 'notice'
        case 'PRESDOCU': return 'presidential'
        default: return 'other'
    }
}

// Full-text search matches any document that mentions H-1B once, so filter on title and abstract.
const RELEVANT = [
    /\bH-1B1?\b/i,
    /\bF-1\b/,
    /optional practical training/i,
    /specialty occupation/i,
    /\bPERM\b/,
    /permanent labor certification/i,
    /wage protections/i,
    /high-skilled nonimmigrant/i,
    /certain nonimmigrant workers/i,
    /nonimmigrant academic students/i,
    /60-day grace period/i,
    /automatic extension.*employment authorization/i,
    /premium processing/i,
    /deference to prior USCIS/i,
    /immigration services fee schedule/i,
]

const EXCLUDED_TITLE = [
    /\bH-2[AB]?\b/,
    /information collection/i,
    /unified agenda/i,
    /privacy act/i,
    /^relocation of/i,
    /commercial drivers/i,
    /adverse effect wage rate/i,
    /temporary (non-?)?agricultural employment/i,
    /northern mariana/i,
    /asylum/i,
]

export function isRelevant({ title, abstract }: TextFields): boolean {
    if (EXCLUDED_TITLE.some(re => re.test(title))) return false
    const text = `${title} ${abstract ?? ''}`
    return RELEVANT.some(re => re.test(text))
}

const TAG_RULES = {
    h1b: /\bH-1B1?\b|specialty occupation|certain nonimmigrant workers/i,
    f1: /\bF-1\b|nonimmigrant academic students/i,
    opt: /\bOPT\b|[Oo]ptional [Pp]ractical [Tt]raining/,
    stem_opt: /STEM (OPT|degree)|STEM optional practical/i,
    wage: /prevailing wage|wage levels?\b|wage protections/i,
    selection: /lottery|weighted selection|selection process|registration (requirement|selection|process|fee)/i,
    cap: /\bcap[- ]subject|numerical (limitation|allocation)|annual cap/i,
    ead: /employment authorization/i,
    perm: /\bPERM\b|permanent labor certification/,
    fees: /\bfees?\b/i,
} as const

export type PolicyTag = keyof typeof TAG_RULES
export const POLICY_TAGS = Object.keys(TAG_RULES) as PolicyTag[]

export const TAG_LABELS: Record<PolicyTag, string> = {
    h1b: 'H-1B',
    f1: 'F-1',
    opt: 'OPT',
    stem_opt: 'STEM OPT',
    wage: 'Wages',
    selection: 'Lottery selection',
    cap: 'H-1B cap',
    ead: 'Work permits (EAD)',
    perm: 'Green card (PERM)',
    fees: 'Fees',
}

export function generateTags({ title, abstract }: TextFields): PolicyTag[] {
    const text = `${title} ${abstract ?? ''}`
    return POLICY_TAGS.filter(tag => TAG_RULES[tag].test(text))
}

const TOPIC_BULLETS: Partial<Record<PolicyTag, string>> = {
    selection: 'Relates to H-1B registration or selection.',
    wage: 'Relates to prevailing wages or wage levels.',
    stem_opt: 'Relates to the STEM OPT extension.',
    opt: 'Relates to Optional Practical Training.',
    ead: 'Relates to employment authorization.',
}

export function impactBullets(doc: TextFields & {
    type: string
    effective_on: string | null
    comments_close_on: string | null
}): string[] {
    const bullets: string[] = []
    switch (normalizeType(doc.type)) {
        case 'RULE':
            bullets.push(doc.effective_on ? `Final rule, effective ${doc.effective_on}.` : 'Final rule.')
            break
        case 'PRORULE':
            bullets.push('Proposed rule. It is not in effect.')
            break
        case 'PRESDOCU':
            bullets.push('Presidential document.')
            break
        case 'NOTICE':
            bullets.push('Agency notice.')
            break
    }
    if (doc.comments_close_on) bullets.push(`Comment deadline: ${doc.comments_close_on}.`)

    const topic = generateTags(doc).find(tag => TOPIC_BULLETS[tag])
    if (topic) bullets.push(TOPIC_BULLETS[topic]!)
    return bullets
}

// Resource Library - Curated links, definitions, disclaimers
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Resources - H1B Compass',
    description: 'H-1B terms in plain language, common questions, data sources and official government links.',
}

const OFFICIAL_LINKS = [
    {
        category: 'USCIS',
        links: [
            {
                title: 'H-1B Specialty Occupations',
                url: 'https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations',
                description: 'Official USCIS H-1B program information'
            },
            {
                title: 'H-1B Cap Season',
                url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-cap-season',
                description: 'Cap season updates and registration information'
            },
            {
                title: 'H-1B Electronic Registration',
                url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process',
                description: 'Registration process and requirements'
            },
            {
                title: 'OPT for F-1 Students',
                url: 'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/students-and-employment',
                description: 'OPT eligibility and application process'
            },
            {
                title: 'STEM OPT Extension',
                url: 'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/optional-practical-training-extension-for-stem-students-stem-opt',
                description: '24-month STEM OPT extension requirements'
            }
        ]
    },
    {
        category: 'Department of Labor',
        links: [
            {
                title: 'FLAG Prevailing Wage Data',
                url: 'https://flag.dol.gov/wage-data/wage-data-downloads',
                description: 'Official wage data for LCA filings'
            },
            {
                title: 'LCA Online Filing',
                url: 'https://flag.dol.gov/',
                description: 'Foreign Labor Application Gateway'
            }
        ]
    },
    {
        category: 'Bureau of Labor Statistics',
        links: [
            {
                title: 'OEWS Data',
                url: 'https://www.bls.gov/oes/',
                description: 'Occupational Employment and Wage Statistics'
            },
            {
                title: 'OEWS Tables',
                url: 'https://www.bls.gov/oes/tables.htm',
                description: 'Download wage tables by occupation and area'
            },
            {
                title: 'Area Definitions',
                url: 'https://www.bls.gov/oes/current/oes_stru.htm',
                description: 'Metropolitan and nonmetropolitan area definitions'
            }
        ]
    },
    {
        category: 'O*NET',
        links: [
            {
                title: 'O*NET Online',
                url: 'https://www.onetonline.org/',
                description: 'Occupation information and SOC codes'
            },
            {
                title: 'O*NET Database',
                url: 'https://www.onetcenter.org/database.html',
                description: 'Download occupation data (CC BY 4.0)'
            }
        ]
    },
    {
        category: 'Federal Register',
        links: [
            {
                title: 'Federal Register',
                url: 'https://www.federalregister.gov/',
                description: 'Official source for proposed and final rules'
            },
            {
                title: 'DHS Rules',
                url: 'https://www.federalregister.gov/agencies/homeland-security-department',
                description: 'Department of Homeland Security regulations'
            }
        ]
    }
]

const DEFINITIONS = [
    {
        term: 'Prevailing Wage',
        definition: 'The average wage paid to similarly employed workers in a specific occupation in the area of intended employment. Required for H-1B LCA filings.'
    },
    {
        term: 'Wage Levels (I-IV)',
        definition: 'DOL wage tiers based on experience: Level I (Entry, 17th percentile), Level II (Qualified, 34th), Level III (Experienced, 50th), Level IV (Fully Competent, 67th). From February 9, 2027, a DOL final rule raises these to about the 34th, 52nd, 70th and 88th percentiles.'
    },
    {
        term: 'SOC Code',
        definition: 'Standard Occupational Classification code: a 6-digit code that categorizes occupations for statistical purposes. Used for wage determinations.'
    },
    {
        term: 'O*NET-SOC Code',
        definition: 'Extended version of SOC with 2 additional digits for more specific occupations. O*NET codes map to parent SOC codes.'
    },
    {
        term: 'Area of Intended Employment',
        definition: 'The geographic location where the H-1B worker will perform services. Determines which prevailing wage applies.'
    },
    {
        term: 'LCA (Labor Condition Application)',
        definition: 'A form filed with DOL before an H-1B petition, attesting that the employer will pay prevailing wage and provide proper working conditions.'
    },
    {
        term: 'Cap-Subject H-1B',
        definition: 'H-1B petitions subject to the annual numerical limits (65,000 + 20,000 for U.S. advanced degree holders). Selected by lottery.'
    },
    {
        term: 'Wage-Based Selection',
        definition: 'Selection method (final rule, effective Feb 27, 2026) where registrations receive entries based on wage level: Level I=1, II=2, III=3, IV=4 entries.'
    }
]

const QUESTIONS = [
    {
        question: 'What does the selection weight mean?',
        answer: 'Each H-1B registration gets entries in the lottery based on its wage level: Level I gets 1, Level II gets 2, Level III gets 3 and Level IV gets 4. More entries raise your weight, but this is not a guarantee or a probability. The rule took effect on February 27, 2026.'
    },
    {
        question: 'Why do prevailing wages and market wages differ?',
        answer: 'Prevailing wages (OFLC) are minimums the Department of Labor sets for visa programs. Market wages (BLS OEWS) show what employers actually pay. Only prevailing wages count for an LCA.'
    },
    {
        question: 'Which location applies to remote work?',
        answer: 'The place where the work is done, which is usually your home if you work remotely. That location decides which prevailing wage applies. Confirm it with your employer and an immigration attorney.'
    },
    {
        question: 'How are the February 2027 wages estimated?',
        answer: 'We apply the new rule’s percentiles (34th, 52nd, 70th and 88th) to BLS wages for the same job and area, reading between the published percentiles in a straight line. When that lands below today’s official wage, we show today’s wage as a minimum. The Department of Labor sets the real numbers.'
    }
]

const DATA_SOURCES = [
    { term: 'Policy documents', definition: 'Federal Register API. Proposed and final rules, presidential documents and notices about H-1B, F-1, OPT and STEM OPT, checked daily.' },
    { term: 'Prevailing wages (OFLC)', definition: 'Department of Labor FLAG downloads. These are the levels used for H-1B filings, replaced when a new wage year is published.' },
    { term: 'Market wages (BLS OEWS)', definition: 'Occupational Employment and Wage Statistics, for context only and not for LCA filings.' },
    { term: 'Occupations', definition: 'Job titles from Department of Labor H-1B filings and the O*NET 31.1 database (CC BY 4.0).' },
]

function Definitions({ items }: { items: { term: string; definition: string }[] }) {
    return (
        <dl className="grid gap-x-12 md:grid-cols-2">
            {items.map(({ term, definition }) => (
                <div key={term} className="border-t border-line py-5">
                    <dt className="font-bold">{term}</dt>
                    <dd className="mt-1 max-w-[66ch]">{definition}</dd>
                </div>
            ))}
        </dl>
    )
}

export default function ResourcesPage() {
    return (
        <div className="space-y-14">
            <div>
                <h1>Resources</h1>
                <p className="mt-3 max-w-[60ch] text-lg">
                    H-1B terms in plain language, common questions, and links to the official sources.
                </p>
                <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-6">
                    {[['#terms', 'Terms'], ['#questions', 'Questions'], ['#links', 'Official links'], ['#data', 'Our data']].map(([href, label]) => (
                        <a key={href} href={href} className="link py-2 font-semibold">{label}</a>
                    ))}
                </nav>
            </div>

            <section aria-labelledby="terms">
                <h2 id="terms" className="mb-4 scroll-mt-6">Terms</h2>
                <Definitions items={DEFINITIONS} />
            </section>

            <section aria-labelledby="questions">
                <h2 id="questions" className="mb-4 scroll-mt-6">Questions</h2>
                {QUESTIONS.map(({ question, answer }) => (
                    <details key={question} className="border-t border-line py-4">
                        <summary className="py-1 font-bold">{question}</summary>
                        <p className="mt-2 max-w-[70ch] pl-4">{answer}</p>
                    </details>
                ))}
            </section>

            <section aria-labelledby="links">
                <h2 id="links" className="mb-4 scroll-mt-6">Official links</h2>
                <div className="grid gap-x-12 gap-y-8 border-t border-line pt-5 md:grid-cols-2 lg:grid-cols-3">
                    {OFFICIAL_LINKS.map(({ category, links }) => (
                        <div key={category}>
                            <h3 className="mb-2">{category}</h3>
                            <ul className="space-y-3">
                                {links.map(({ url, title, description }) => (
                                    <li key={url}>
                                        <a className="link" href={url} target="_blank" rel="noopener noreferrer">{title}</a>
                                        <span className="block text-sm text-mute">{description}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            <section aria-labelledby="data">
                <h2 id="data" className="mb-4 scroll-mt-6">Our data</h2>
                <Definitions items={DATA_SOURCES} />
            </section>

            <section aria-labelledby="disclaimer" className="bg-soft p-6">
                <h2 id="disclaimer">This is information, not legal advice</h2>
                <p className="mt-2 max-w-[75ch]">
                    Immigration law is complex and changes often. Check anything important against the official sources, and ask a qualified immigration attorney about your own situation.
                </p>
            </section>
        </div>
    )
}

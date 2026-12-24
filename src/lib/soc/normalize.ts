// Turns job titles into comparable keys, so "Sr. Software Engineer II" and
// "Software Engineer" are treated as the same role.

const PHRASES: [RegExp, string][] = [
  [/c\+\+/g, ' cplusplus '],
  [/c#/g, ' csharp '],
  [/\.net\b/g, ' dotnet '],
  [/\bsdet\b/g, 'software development engineer in test'],
  [/\bswe\b/g, 'software engineer'],
  [/\bsoftware dev\b/g, 'software development'],
  [/\bfront[\s-]?end\b/g, 'frontend'],
  [/\bback[\s-]?end\b/g, 'backend'],
  [/\bfull[\s-]?stack\b/g, 'fullstack'],
  [/\bdev[\s-]?ops\b/g, 'devops'],
  [/\bcyber[\s-]security\b/g, 'cybersecurity'],
  [/\bquality assurance\b/g, 'qa'],
  [/\bmachine learning\b/g, 'ml'],
  [/\bartificial intelligence\b/g, 'ai'],
  [/\buser experience\b/g, 'ux'],
  [/\buser interface\b/g, 'ui'],
  [/\bbusiness intelligence\b/g, 'bi'],
  [/\binformation technology\b/g, 'it'],
  [/\bhuman resources?\b/g, 'hr'],
  [/\bpost[\s-]doc(toral)?\b|\bpostdoc\b/g, 'postdoctoral'],
]

const WORDS = new Map([
  ['eng', 'engineer'], ['engr', 'engineer'], ['mgr', 'manager'], ['mngr', 'manager'],
  ['dev', 'developer'], ['admin', 'administrator'], ['asst', 'assistant'], ['assoc', 'associate'],
  ['vp', 'vice president'], ['mgmt', 'management'], ['mktg', 'marketing'], ['mfg', 'manufacturing'],
  ['infra', 'infrastructure'], ['spclst', 'specialist'], ['sw', 'software'], ['quant', 'quantitative'],
])

const STOPWORDS = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with'])

// Seniority changes the wage level, not the occupation
const SENIORITY = new Set([
  'senior', 'sr', 'junior', 'jr', 'staff', 'principal', 'entry', 'mid', 'level', 'grade',
  'i', 'ii', 'iii', 'iv', 'v', 'vi',
])

export function titleTokens(title: string): string[] {
  let text = title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  const withoutParens = text.replace(/\([^)]*\)/g, ' ')
  if (/[a-z]/.test(withoutParens)) text = withoutParens
  for (const [pattern, replacement] of PHRASES) text = text.replace(pattern, replacement)

  const words = text
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(word => word && !STOPWORDS.has(word) && !/^\d+$/.test(word))
    .flatMap(word => (WORDS.get(word) ?? word).split(' '))
    .map(singular)

  const role = words.filter(word => !SENIORITY.has(word))
  if (role[0] === 'lead' && role.length > 2) role.shift()
  return role.length > 0 ? role : words
}

export function titleKey(title: string): string {
  return titleTokens(title).join(' ')
}

function singular(word: string): string {
  if (word.length < 4 || /(ss|us|is|ics)$/.test(word)) return word
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y'
  return word.endsWith('s') ? word.slice(0, -1) : word
}

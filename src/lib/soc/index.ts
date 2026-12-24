import data from '../../data/title-index.json'
import { loadIndex, matchTitle, type MatchResult, type TitleIndex, type TitleIndexFile } from './match'

let index: TitleIndex | undefined

export function matchJobTitle(title: string): MatchResult {
  index ??= loadIndex(data as unknown as TitleIndexFile)
  return matchTitle(index, title)
}

export const titleIndexMeta: TitleIndexFile['meta'] = data.meta

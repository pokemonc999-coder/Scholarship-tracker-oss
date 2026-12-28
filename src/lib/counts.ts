export interface TextStats {
  words: number
  charactersWithSpaces: number
  charactersWithoutSpaces: number
  paragraphs: number
  readingTimeMinutes: number
}

const WORDS_PER_MINUTE = 200

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function countCharactersWithSpaces(text: string): number {
  return text.length
}

export function countCharactersWithoutSpaces(text: string): number {
  return text.replace(/\s/g, '').length
}

export function countParagraphs(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\n\s*\n/).filter((block) => block.trim().length > 0).length
}

export function estimateReadingTimeMinutes(wordCount: number): number {
  if (wordCount <= 0) return 0
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE))
}

export function getTextStats(text: string): TextStats {
  const words = countWords(text)
  return {
    words,
    charactersWithSpaces: countCharactersWithSpaces(text),
    charactersWithoutSpaces: countCharactersWithoutSpaces(text),
    paragraphs: countParagraphs(text),
    readingTimeMinutes: estimateReadingTimeMinutes(words),
  }
}

export interface LimitProgress {
  current: number
  limit: number
  ratio: number
  remaining: number
  overLimit: boolean
}

export function getLimitProgress(current: number, limit: number | null): LimitProgress | null {
  if (limit === null || limit <= 0) return null
  const remaining = limit - current
  return {
    current,
    limit,
    ratio: current / limit,
    remaining,
    overLimit: current > limit,
  }
}

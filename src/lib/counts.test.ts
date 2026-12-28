import { describe, expect, it } from 'vitest'
import {
  countCharactersWithoutSpaces,
  countCharactersWithSpaces,
  countParagraphs,
  countWords,
  estimateReadingTimeMinutes,
  getLimitProgress,
  getTextStats,
} from './counts'

describe('text counting', () => {
  it('counts words across mixed whitespace', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('   ')).toBe(0)
    expect(countWords('Hello world')).toBe(2)
    expect(countWords('  one\n two\tthree  ')).toBe(3)
  })

  it('counts characters with and without spaces', () => {
    const text = 'Hi there'
    expect(countCharactersWithSpaces(text)).toBe(8)
    expect(countCharactersWithoutSpaces(text)).toBe(7)
    expect(countCharactersWithoutSpaces('a \n b')).toBe(2)
  })

  it('counts paragraphs separated by blank lines', () => {
    expect(countParagraphs('')).toBe(0)
    expect(countParagraphs('Only one block')).toBe(1)
    expect(countParagraphs('First\n\nSecond\n\n\nThird')).toBe(3)
  })

  it('estimates reading time at 200 words per minute', () => {
    expect(estimateReadingTimeMinutes(0)).toBe(0)
    expect(estimateReadingTimeMinutes(1)).toBe(1)
    expect(estimateReadingTimeMinutes(200)).toBe(1)
    expect(estimateReadingTimeMinutes(201)).toBe(2)
  })

  it('returns combined stats and limit progress', () => {
    const stats = getTextStats('Hello world.\n\nSecond paragraph.')
    expect(stats.words).toBe(4)
    expect(stats.paragraphs).toBe(2)
    expect(stats.readingTimeMinutes).toBe(1)

    expect(getLimitProgress(10, null)).toBeNull()
    expect(getLimitProgress(12, 10)).toMatchObject({
      remaining: -2,
      overLimit: true,
    })
    expect(getLimitProgress(5, 10)?.ratio).toBe(0.5)
  })
})

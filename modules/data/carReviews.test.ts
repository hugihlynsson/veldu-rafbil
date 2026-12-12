import { describe, expect, it } from 'vitest'

import cars from './cars'
import { carSlug } from './getCarId'
import carReviews from './carReviews'
import {
  MAX_STARTER_LENGTH,
  MIN_QUESTIONS,
  QUESTION_COUNT,
  reviewFactsKey,
} from '@/scripts/reviewPrompt'

const bySlug = new Map(cars.map((car) => [carSlug(car), car]))

describe('the car reviews', () => {
  it('has one for every car', () => {
    const missing = [...bySlug.keys()].filter((slug) => !(slug in carReviews))
    // A new or renamed car: write its review as the write-car-reviews skill says
    expect(missing).toEqual([])
  })

  it('reviews only cars on the list', () => {
    const gone = Object.keys(carReviews).filter((slug) => !bySlug.has(slug))
    // A car taken off the list or renamed: delete its entry
    expect(gone).toEqual([])
  })

  // A review quotes its car's figures and the gaps to its similar cars
  it('has each written from the figures as they are now', () => {
    const stale = [...bySlug].flatMap(([slug, car]) => {
      const review = carReviews[slug]
      return review && review.facts !== reviewFactsKey(car) ? [slug] : []
    })
    // Their figures changed: write them again as the write-car-reviews skill says
    expect(stale).toEqual([])
  })

  // The rules ask for some 150 words: far fewer is a review that stopped
  // short, far more one that retells the table above it
  it('has each about as long as the rules ask', () => {
    for (const [slug, { paragraphs }] of Object.entries(carReviews)) {
      const words = paragraphs.join(' ').split(/\s+/).length
      expect(words, slug).toBeGreaterThanOrEqual(70)
      expect(words, slug).toBeLessThanOrEqual(260)
    }
  })

  it('has each in plain paragraphs', () => {
    for (const { paragraphs } of Object.values(carReviews)) {
      expect(paragraphs.length).toBeGreaterThan(0)
      for (const paragraph of paragraphs) {
        expect(paragraph.trim()).toBe(paragraph)
        expect(paragraph).not.toMatch(/\*\*|__|^#|^[-*•]\s|\n/)
      }
    }
  })

  // The price a review quotes is what the buyer pays, grant or none. "Styrkur"
  // is also a car's strength, so only the grant's own forms are looked for
  it('never mentions the grant', () => {
    const named = /rafbílastyrk|ríkisstyrk|\bstyrk(inn|num|s)?\b/i
    for (const [slug, { paragraphs, questions }] of Object.entries(
      carReviews,
    )) {
      expect([...paragraphs, ...questions].join(' '), slug).not.toMatch(named)
    }
  })

  // A review speaks of "fólk sem vill…", never to the reader or as a writer.
  // The questions are the reader's own words, so they may say "ég"
  it('never addresses the reader or speaks for itself', () => {
    const person =
      /(?<!\p{L})(þú|þig|þér|þín\p{L}*|þinn\p{L}*|þitt|ég|mig|mér|okkur|okkar|færðu|velurðu|kemstu|viltu|þurfirðu|geturðu|ertu)(?!\p{L})/iu
    for (const [slug, { paragraphs }] of Object.entries(carReviews)) {
      expect(paragraphs.join(' '), slug).not.toMatch(person)
    }
  })

  // The chat offers three at a time, drawn afresh each time it is focused
  it('has questions to start on with each, as pills can show them', () => {
    for (const { questions } of Object.values(carReviews)) {
      expect(questions.length).toBeGreaterThanOrEqual(MIN_QUESTIONS)
      expect(questions.length).toBeLessThanOrEqual(QUESTION_COUNT)
      expect(new Set(questions).size).toBe(questions.length)
      for (const question of questions) {
        expect(question.trim()).toBe(question)
        expect(question).toMatch(/\?$/)
        expect(question).not.toMatch(/^\d+[.)]\s|^[-*•]\s|["„“”]|\*\*/)
        expect(question.length).toBeLessThanOrEqual(MAX_STARTER_LENGTH)
      }
    }
  })
})

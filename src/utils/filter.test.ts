import { describe, expect, it } from 'vitest'
import { matchesFilter } from './filter'
import type { Card } from '../types'

const card: Card = {
  id: '1',
  title: 'Build responsive navbar',
  description: 'Collapse into a menu on mobile',
  labels: ['feature'],
  position: 1000,
}

describe('matchesFilter', () => {
  it('matches everything when no filter is set', () => {
    expect(matchesFilter(card, '', [])).toBe(true)
    expect(matchesFilter(card, '   ', [])).toBe(true)
  })
  it('searches the title, ignoring case', () => {
    expect(matchesFilter(card, 'NAVBAR', [])).toBe(true)
    expect(matchesFilter(card, 'footer', [])).toBe(false)
  })
  it('searches the description too', () => {
    expect(matchesFilter(card, 'mobile', [])).toBe(true)
  })
  it('requires one of the selected labels', () => {
    expect(matchesFilter(card, '', ['feature', 'bug'])).toBe(true)
    expect(matchesFilter(card, '', ['bug'])).toBe(false)
  })
  it('combines text and label filters', () => {
    expect(matchesFilter(card, 'navbar', ['bug'])).toBe(false)
    expect(matchesFilter(card, 'navbar', ['feature'])).toBe(true)
  })
  it('handles cards that have no labels', () => {
    expect(matchesFilter({ id: '2', title: 'Plain', position: 1 }, '', ['bug'])).toBe(false)
  })
})

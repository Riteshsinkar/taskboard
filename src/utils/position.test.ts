import { describe, expect, it } from 'vitest'
import { positionBetween } from './position'

describe('positionBetween', () => {
  it('starts an empty list at 1000', () => {
    expect(positionBetween(undefined, undefined)).toBe(1000)
  })
  it('appends after the last item', () => {
    expect(positionBetween(2000, undefined)).toBe(3000)
  })
  it('prepends before the first item', () => {
    expect(positionBetween(undefined, 1000)).toBe(0)
  })
  it('inserts between two items at the midpoint', () => {
    expect(positionBetween(1000, 2000)).toBe(1500)
  })
})

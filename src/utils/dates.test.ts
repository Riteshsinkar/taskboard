import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dueStatus, formatDue } from './dates'

describe('dueStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 8, 15, 30)) // 8 Dec 2026, afternoon
  })
  afterEach(() => vi.useRealTimers())

  it('flags past dates as overdue', () => {
    expect(dueStatus('2026-12-07')).toBe('overdue')
  })
  it('treats today and the next two days as due soon', () => {
    expect(dueStatus('2026-12-08')).toBe('soon')
    expect(dueStatus('2026-12-10')).toBe('soon')
  })
  it('treats later dates as ok', () => {
    expect(dueStatus('2026-12-11')).toBe('ok')
  })
})

describe('formatDue', () => {
  it('shows the day that was entered, not the previous day (no UTC shift)', () => {
    expect(formatDue('2026-01-05')).toContain('5')
  })
})

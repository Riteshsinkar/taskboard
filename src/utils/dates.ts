// Parse 'YYYY-MM-DD' as a LOCAL date. new Date('2026-01-05') is parsed as UTC,
// which can show the previous day in timezones behind UTC.
const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export type DueStatus = 'overdue' | 'soon' | 'ok'

export function dueStatus(iso: string): DueStatus {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.round((parse(iso).getTime() - today.getTime()) / 86_400_000)
  if (days < 0) return 'overdue'
  if (days <= 2) return 'soon'
  return 'ok'
}

export const formatDue = (iso: string) =>
  parse(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

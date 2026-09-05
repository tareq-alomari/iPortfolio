/** Safe date formatting: never renders "Invalid Date" or epoch for bad input. */

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const d = new Date(normalized)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(
  value: string | null | undefined,
  locale: 'ar' | 'en',
  opts?: Intl.DateTimeFormatOptions,
): string {
  const d = toDate(value)
  if (!d) return ''
  return d.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', opts ?? { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatDateTime(value: string | null | undefined, locale: 'ar' | 'en'): string {
  const d = toDate(value)
  if (!d) return ''
  return d.toLocaleString(locale === 'ar' ? 'ar-SA' : 'en-US')
}

export const PERIOD_COLORS: Record<string, string> = {
  Medieval:      '#78350f',
  Renaissance:   '#92400e',
  Baroque:       '#7c3aed',
  Classical:     '#1d4ed8',
  Romantic:      '#b91c1c',
  Modern:        '#047857',
  Contemporary:  '#374151',
}

export const PERIOD_LABELS: string[] = [
  'Medieval',
  'Renaissance',
  'Baroque',
  'Classical',
  'Romantic',
  'Modern',
  'Contemporary',
]

export function getPeriodColor(period: string | null | undefined): string {
  if (!period) return '#4b5563'
  return PERIOD_COLORS[period] ?? '#4b5563'
}

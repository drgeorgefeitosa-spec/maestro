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

// Tradução dos períodos para Português
export const PERIOD_PT: Record<string, string> = {
  Medieval:      'Medieval',
  Renaissance:   'Renascimento',
  Baroque:       'Barroco',
  Classical:     'Clássico',
  Romantic:      'Romântico',
  Modern:        'Moderno',
  Contemporary:  'Contemporâneo',
}

export function getPeriodColor(period: string | null | undefined): string {
  if (!period) return '#4b5563'
  return PERIOD_COLORS[period] ?? '#4b5563'
}

/** Retorna o nome do período em Português */
export function getPeriodLabel(period: string | null | undefined): string {
  if (!period) return ''
  return PERIOD_PT[period] ?? period
}

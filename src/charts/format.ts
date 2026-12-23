export function formatChartNumber(value: number, lang: 'es' | 'en', digits = 3): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(value);
}

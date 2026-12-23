export function formatChartNumber(value: number, lang: 'es' | 'en', decimals: number): string {
  return new Intl.NumberFormat(lang, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

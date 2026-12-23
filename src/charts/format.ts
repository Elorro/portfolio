export function formatChartNumber(value: number, lang: 'es' | 'en', digits = 3): string {
  const extraPrecision = digits === 3 && value > 0 && value < 0.01;
  return new Intl.NumberFormat(lang, {
    minimumFractionDigits: digits,
    maximumFractionDigits: extraPrecision ? digits + 1 : digits,
  }).format(value);
}

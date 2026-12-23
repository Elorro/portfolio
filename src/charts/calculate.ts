import { line } from 'd3-shape';
import type { HurstRow, CalibrationData } from './data';

export type HurstSegment = HurstRow[];
export function hurstSegments(series: HurstRow[]): HurstSegment[] {
  const segments: HurstSegment[] = []; let current: HurstRow[] = [];
  for (const row of series) {
    if (row.H === null) { if (current.length) segments.push(current); current = []; }
    else current.push(row);
  }
  if (current.length) segments.push(current);
  return segments;
}
export function hurstPath(series: HurstRow[], x: (row: HurstRow) => number, y: (row: HurstRow) => number): string {
  return line<HurstRow>().defined((d) => d.H !== null).x(x).y(y)(series) ?? '';
}
export function localTime(ts: string): string { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(Date.parse(ts) - 4 * 60 * 60 * 1000)); }
export function hurstSummary(series: HurstRow[]) {
  const defined = series.filter((row) => row.H !== null);
  const minimum = defined.reduce((best, row) => row.H! < best.H! ? row : best);
  const at = (time: string) => series.find((row) => localTime(row.bar_ts) === time) ?? null;
  return { first: defined[0]!, minimum, at1359: at('13:59'), at1400: at('14:00'), at1401: at('14:01'), last: defined.at(-1)!, withH: defined.length, withoutH: series.length - defined.length };
}
export function calibrationPoints(data: CalibrationData) {
  return data.calibracion.prob_media_predicha.flatMap((mean, i) => {
    const count = data.calibracion.conteo_por_bin[i]!;
    return count ? [{ mean, observed: data.calibracion.fraccion_positivos_observada[i]!, count, bin: i }] : [];
  });
}
export function substituteTokens(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(values[key] ?? `{${key}}`));
}

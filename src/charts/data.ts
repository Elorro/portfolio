import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

// Author decision confirmed 2026-12-22: -04:00 on every bar_ts declares ET (EDT).
export const HURST_OFFSET = '-04:00' as const;
export const HURST_TIMEZONE_LABEL = 'ET (UTC−4, EDT)' as const;

const rowSchema = z.object({ symbol: z.string(), bar_ts: z.string(), H: z.number().finite().nullable(), D: z.number().finite().nullable(), status: z.string() });
const hurstSchema = z.object({ symbol: z.string(), session_date: z.string(), timeframe: z.string(), window: z.number().int().positive(), note: z.string(), series: z.array(rowSchema) });
const calibrationSchema = z.object({ experiment: z.string(), source: z.string(), n_test: z.number().int().nonnegative(), ece_uniform_10: z.number(), calibracion: z.object({ estrategia: z.string(), n_bins: z.number().int().positive(), prob_media_predicha: z.array(z.number()), fraccion_positivos_observada: z.array(z.number()), conteo_por_bin: z.array(z.number()) }) });
export type HurstRow = z.infer<typeof rowSchema>;
export type HurstData = z.infer<typeof hurstSchema>;
export type CalibrationData = z.infer<typeof calibrationSchema>;

function fail(file: string, field: string, message: string): never { throw new Error(`${file} [${field}]: ${message}`); }
export function validateHurst(value: unknown, file = 'hurst-fomc-2026-06-17.json'): HurstData {
  const parsed = hurstSchema.safeParse(value);
  if (!parsed.success) { const issue = parsed.error.issues[0]!; fail(file, issue.path.join('.') || 'root', issue.message); }
  const data = parsed.data;
  let previous = -Infinity;
  data.series.forEach((row, i) => {
    const field = `series.${i}`;
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-\d\d:\d\d$/.test(row.bar_ts)) fail(file, `${field}.bar_ts`, 'must be ISO timestamp with offset');
    if (!row.bar_ts.endsWith(HURST_OFFSET)) fail(file, `${field}.bar_ts`, `offset must be ${HURST_OFFSET}`);
    const timestamp = Date.parse(row.bar_ts);
    if (timestamp <= previous || (previous !== -Infinity && timestamp - previous !== 60_000)) fail(file, `${field}.bar_ts`, 'timestamps must grow strictly in 60 second steps');
    previous = timestamp;
    if ((row.H === null) !== (row.D === null)) fail(file, field, 'H and D must both be null or both numbers');
    if (row.H !== null) {
      if (row.H < 0 || row.H > 1) fail(file, `${field}.H`, 'must be in [0,1]');
      if (Math.abs(row.D! - (2 - row.H)) > 1e-6) fail(file, `${field}.D`, 'must equal 2-H within 1e-6');
    }
    if (row.status !== 'computed' && row.status !== 'nan_incomplete') fail(file, `${field}.status`, 'unsupported status');
    if ((row.status === 'computed') !== (row.H !== null)) fail(file, `${field}.status`, 'does not match H presence');
  });
  return data;
}
export function validateCalibration(value: unknown, file = 'hypertension-b1-calibration.json'): CalibrationData {
  const parsed = calibrationSchema.safeParse(value);
  if (!parsed.success) { const issue = parsed.error.issues[0]!; fail(file, issue.path.join('.') || 'root', issue.message); }
  const data = parsed.data; const bins = data.calibracion;
  if (!(data.ece_uniform_10 >= 0 && data.ece_uniform_10 <= 1)) fail(file, 'ece_uniform_10', 'must be in [0,1]');
  const { prob_media_predicha: means, fraccion_positivos_observada: fractions, conteo_por_bin: counts } = bins;
  if (means.length !== fractions.length || means.length !== counts.length) fail(file, 'calibracion', 'lists must have equal length');
  means.forEach((n, i) => { if (n < 0 || n > 1) fail(file, `calibracion.prob_media_predicha.${i}`, 'must be in [0,1]'); });
  fractions.forEach((n, i) => { if (n < 0 || n > 1) fail(file, `calibracion.fraccion_positivos_observada.${i}`, 'must be in [0,1]'); });
  counts.forEach((n, i) => { if (!Number.isInteger(n) || n < 0) fail(file, `calibracion.conteo_por_bin.${i}`, 'must be integer >= 0'); });
  if (counts.reduce((a, b) => a + b, 0) !== data.n_test) fail(file, 'n_test', 'must equal sum of bin counts');
  return data;
}
async function load<T>(filename: string, validate: (v: unknown, file?: string) => T): Promise<T> {
  const file = path.join(process.cwd(), 'data/charts', filename);
  let value: unknown;
  try { value = JSON.parse(await readFile(file, 'utf8')); } catch (error) { fail(filename, 'root', String(error)); }
  return validate(value, filename);
}
export const loadHurst = () => load('hurst-fomc-2026-06-17.json', validateHurst);
export const loadCalibration = () => load('hypertension-b1-calibration.json', validateCalibration);

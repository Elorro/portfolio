import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { calibrationPoints, hurstPath, hurstSegments, hurstSummary, substituteTokens } from '../src/charts/calculate';
import { validateCalibration, validateHurst, type CalibrationData, type HurstData } from '../src/charts/data';
import { CalibrationChart } from '../src/components/CalibrationChart';
import { HurstRegimeChart } from '../src/components/HurstRegimeChart';
import { formatChartNumber } from '../src/charts/format';
import { es } from '../src/i18n/dictionaries/es';

const fixture = async <T,>(name: string) => JSON.parse(await readFile(path.join(process.cwd(), `tests/fixtures/charts/${name}.json`), 'utf8')) as T;

describe('server charts', () => {
  it('keeps each interior gap as a separate segment and SVG subpath', async () => {
    const data = await fixture<HurstData>('hurst'); const segments = hurstSegments(data.series);
    expect(segments).toHaveLength(3);
    expect(segments.map((segment) => segment.length)).toEqual([2, 1, 1]);
    expect(hurstPath(data.series, (row) => data.series.indexOf(row), (row) => row.H ?? 0).match(/M/g)).toHaveLength(3);
  });
  it('omits empty calibration bins from points', async () => {
    const data = await fixture<CalibrationData>('calibration'); const points = calibrationPoints(data);
    expect(points).toHaveLength(8); expect(points.some((point) => point.bin === 2 || point.bin === 5)).toBe(false);
  });
  it('rejects malformed timestamps, offset, D relationship and calibration count sum', async () => {
    const hurst = await fixture<HurstData>('hurst');
    const run = (rows: HurstData['series']) => () => validateHurst({ ...hurst, series: rows }, 'synthetic-hurst.json');
    const timestamp = structuredClone(hurst.series); timestamp[1]!.bar_ts = timestamp[0]!.bar_ts;
    expect(run(timestamp)).toThrow('synthetic-hurst.json [series.1.bar_ts]');
    const offset = structuredClone(hurst.series); offset[1]!.bar_ts = '2026-01-01T09:31:00-05:00';
    expect(run(offset)).toThrow('offset must be -04:00');
    const dimension = structuredClone(hurst.series); dimension[1]!.D = 1.2;
    expect(run(dimension)).toThrow('[series.1.D]');
    const calibration = await fixture<CalibrationData>('calibration'); calibration.n_test++;
    expect(() => validateCalibration(calibration, 'synthetic-calibration.json')).toThrow('[n_test]');
  });
  it('renders accessible SVGs with title, description and alternative table', async () => {
    const html = renderToString(await HurstRegimeChart({ dictionary: es, lang: 'es', data: validateHurst(await fixture<unknown>('hurst')) }));
    const calibration = renderToString(await CalibrationChart({ dictionary: es, lang: 'es', data: validateCalibration(await fixture<unknown>('calibration')) }));
    for (const output of [html, calibration]) {
      expect(output).toContain('<title'); expect(output).toContain('<desc'); expect(output).toContain('<details'); expect(output).toContain('<table');
      expect(output).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    }
    expect((calibration.match(/<circle/g) ?? []).length).toBe(8);
    expect((html.match(/<path/g) ?? []).length).toBe(1);
  });
  it('substitutes all provided tokens', () => {
    expect(substituteTokens('n={n} ECE={ece} min={min} at={minTime}', { n: 4, ece: '0,1', min: '0,2', minTime: '10:01' })).toBe('n=4 ECE=0,1 min=0,2 at=10:01');
  });
  it('formats ECE to four decimals and the Hurst minimum to three', () => {
    expect(formatChartNumber(0.0079, 'es', 4)).toBe('0,0079');
    expect(formatChartNumber(0.0079, 'en', 4)).toBe('0.0079');
    expect(formatChartNumber(0.35, 'es', 3)).toBe('0,350');
    expect(formatChartNumber(0.35, 'en', 3)).toBe('0.350');
    expect(formatChartNumber(0.0079, 'es', 3)).toBe('0,008');
    expect(formatChartNumber(0.0079, 'en', 3)).toBe('0.008');
  });
  it('summarizes the real data without literal chart values', async () => {
    const data = validateHurst(await fixture<unknown>('hurst'));
    expect(hurstSummary(data.series).withH).toBe(4);
  });
});

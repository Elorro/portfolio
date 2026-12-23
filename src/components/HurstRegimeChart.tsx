import { scaleLinear } from 'd3-scale';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { loadHurst, HURST_TIMEZONE_LABEL, type HurstData } from '@/charts/data';
import { hurstPath, hurstSummary, localTime } from '@/charts/calculate';
import { formatChartNumber } from '@/charts/format';
import { substituteTokens } from '@/charts/calculate';

export async function HurstRegimeChart({ dictionary, lang, data: supplied }: { dictionary: Dictionary; lang: 'es' | 'en'; data?: HurstData }) {
  const data = supplied ?? await loadHurst(); const summary = hurstSummary(data.series);
  const width = 720; const height = 300; const left = 54; const right = 14; const top = 20; const bottom = 48;
  const x = scaleLinear().domain([0, data.series.length]).range([left, width - right]);
  const y = scaleLinear().domain([0, 1]).range([height - bottom, top]);
  const path = hurstPath(data.series, (row) => x(data.series.indexOf(row)), (row) => y(row.H!));
  const at1400 = data.series.findIndex((row) => localTime(row.bar_ts) === '14:00');
  const minIndex = data.series.indexOf(summary.minimum);
  const minLabel = substituteTokens(dictionary.hurstMin, { min: formatChartNumber(summary.minimum.H!, lang, 3), minTime: localTime(summary.minimum.bar_ts) });
  const titleId = `hurst-title-${lang}`; const descId = `hurst-desc-${lang}`;
  const ticks = ['09:30', '11:00', '12:30', '14:00', '16:00'];
  const tickX = (time: string) => x(time === '16:00' ? data.series.length : Math.max(0, data.series.findIndex((row) => localTime(row.bar_ts) === time)));
  return <figure className="chart-figure"><h3>{dictionary.hurstTitle}</h3><svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
    <title id={titleId}>{dictionary.hurstTitle}</title><desc id={descId}>{dictionary.hurstDesc}</desc>
    <line x1={left} x2={width - right} y1={y(.5)} y2={y(.5)} stroke="var(--border)" strokeDasharray="4 4" />
    <line x1={x(at1400)} x2={x(at1400)} y1={top} y2={height - bottom} stroke="var(--accent-2)" strokeDasharray="3 4" />
    <text x={x(at1400) + 4} y={top + 12} fill="var(--text-muted)">14:00 ET</text>
    <path data-chart="hurst-series" d={path} fill="none" stroke="var(--accent-1)" strokeWidth="2" />
    <circle cx={x(minIndex)} cy={y(summary.minimum.H!)} r="4" fill="var(--accent-hot)" />
    <text x={Math.min(x(minIndex) + 7, width - 185)} y={y(summary.minimum.H!) - 8} fill="var(--text-muted)">{minLabel}</text>
    <text x={left + 4} y={height - bottom - 10} fill="var(--text-muted)">{dictionary.hurstGap}</text>
    {ticks.map((tick) => <g key={tick}><line x1={tickX(tick)} x2={tickX(tick)} y1={height - bottom} y2={height - bottom + 4} stroke="var(--text-muted)" /><text x={tickX(tick)} y={height - 20} textAnchor="middle" fill="var(--text-muted)">{tick}</text></g>)}
    {[0, .5, 1].map((tick) => <text key={tick} x={left - 8} y={y(tick) + 4} textAnchor="end" fill="var(--text-muted)">{formatChartNumber(tick, lang, 1)}</text>)}
    <text x={width / 2} y={height - 2} textAnchor="middle" fill="var(--text-muted)">{dictionary.hurstAxisX.replace(/ET \(UTC−4, EDT\)/, HURST_TIMEZONE_LABEL)}</text>
    <text x="12" y={height / 2} transform={`rotate(-90 12 ${height / 2})`} textAnchor="middle" fill="var(--text-muted)">{dictionary.hurstAxisY}</text>
  </svg><figcaption>{dictionary.hurstCaption}</figcaption><details><summary>{dictionary.chartTableToggle}</summary><table><tbody>
    <tr><th>{lang === 'es' ? 'Primera barra con H' : 'First bar with H'}</th><td>{localTime(summary.first.bar_ts)} ET</td><td>{formatChartNumber(summary.first.H!, lang, 3)}</td></tr>
    <tr><th>{lang === 'es' ? 'Mínimo' : 'Minimum'}</th><td>{localTime(summary.minimum.bar_ts)} ET</td><td>{formatChartNumber(summary.minimum.H!, lang, 3)}</td></tr>
    {[summary.at1359, summary.at1400, summary.at1401].map((row, i) => <tr key={i}><th>{['13:59', '14:00', '14:01'][i]} ET</th><td>{row ? localTime(row.bar_ts) : '—'}</td><td>{row?.H == null ? '—' : formatChartNumber(row.H, lang, 3)}</td></tr>)}
    <tr><th>{lang === 'es' ? 'Última barra' : 'Last bar'}</th><td>{localTime(summary.last.bar_ts)} ET</td><td>{formatChartNumber(summary.last.H!, lang, 3)}</td></tr>
    <tr><th>{lang === 'es' ? 'Barras con H' : 'Bars with H'}</th><td colSpan={2}>{summary.withH}</td></tr><tr><th>{lang === 'es' ? 'Barras sin H' : 'Bars without H'}</th><td colSpan={2}>{summary.withoutH}</td></tr>
  </tbody></table></details></figure>;
}

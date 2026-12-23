import { scaleLinear, scaleSqrt } from 'd3-scale';
import type { Dictionary } from '@/i18n/dictionaries/es';
import { loadCalibration, type CalibrationData } from '@/charts/data';
import { calibrationPoints, substituteTokens } from '@/charts/calculate';
import { formatChartNumber } from '@/charts/format';

export async function CalibrationChart({ dictionary, lang, data: supplied }: { dictionary: Dictionary; lang: 'es' | 'en'; data?: CalibrationData }) {
  const data = supplied ?? await loadCalibration(); const points = calibrationPoints(data);
  const width = 640; const height = 360; const left = 58; const right = 20; const top = 22; const bottom = 54;
  const x = scaleLinear().domain([0, 1]).range([left, width - right]); const y = scaleLinear().domain([0, 1]).range([height - bottom, top]);
  const radius = scaleSqrt().domain([0, Math.max(...points.map((point) => point.count))]).range([3, 11]);
  const number = (value: number) => formatChartNumber(value, lang, 3); const titleId = `calibration-title-${lang}`; const descId = `calibration-desc-${lang}`;
  const caption = substituteTokens(dictionary.calibrationCaption, { n: new Intl.NumberFormat(lang).format(data.n_test), ece: number(data.ece_uniform_10) });
  return <figure className="chart-figure"><h3>{dictionary.calibrationTitle}</h3><svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={`${titleId} ${descId}`}>
    <title id={titleId}>{dictionary.calibrationTitle}</title><desc id={descId}>{dictionary.calibrationDesc}</desc>
    <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke="var(--text-muted)" strokeDasharray="5 4" />
    {[0, .25, .5, .75, 1].map((tick) => <g key={tick}><line x1={x(tick)} x2={x(tick)} y1={height - bottom} y2={height - bottom + 4} stroke="var(--text-muted)" /><text x={x(tick)} y={height - 28} textAnchor="middle" fill="var(--text-muted)">{formatChartNumber(tick, lang, 2)}</text><text x={left - 8} y={y(tick) + 4} textAnchor="end" fill="var(--text-muted)">{formatChartNumber(tick, lang, 2)}</text></g>)}
    {points.map((point) => <g key={point.bin}><circle cx={x(point.mean)} cy={y(point.observed)} r={radius(point.count)} fill="var(--accent-1)" /><text x={x(point.mean)} y={y(point.observed) - radius(point.count) - 4} textAnchor="middle" fill="var(--text-muted)">{point.count}</text></g>)}
    <text x={width / 2} y={height - 3} textAnchor="middle" fill="var(--text-muted)">{dictionary.calibrationAxisX}</text><text x="14" y={height / 2} transform={`rotate(-90 14 ${height / 2})`} textAnchor="middle" fill="var(--text-muted)">{dictionary.calibrationAxisY}</text>
  </svg><figcaption>{caption}</figcaption><details><summary>{dictionary.chartTableToggle}</summary><table><thead><tr><th>Bin</th><th>{dictionary.calibrationAxisX}</th><th>{dictionary.calibrationAxisY}</th><th>{lang === 'es' ? 'Conteo' : 'Count'}</th></tr></thead><tbody>
    {data.calibracion.prob_media_predicha.map((mean, i) => <tr key={i}><th>{i + 1}</th><td>{number(mean)}</td><td>{number(data.calibracion.fraccion_positivos_observada[i]!)}</td><td>{data.calibracion.conteo_por_bin[i]}</td></tr>)}
  </tbody></table></details></figure>;
}

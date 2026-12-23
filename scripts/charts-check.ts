import { loadCalibration, loadHurst } from '../src/charts/data';

async function main() {
  await loadHurst();
  await loadCalibration();
  console.log('Datos de gráficas válidos: 2 archivo(s).');
}
void main();

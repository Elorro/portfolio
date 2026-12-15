import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkContentDirectory } from '../src/content/check';
import { en } from '../src/i18n/dictionaries/en';
import { es } from '../src/i18n/dictionaries/es';

const previous = process.env.CONTENT_SOURCE;
afterEach(() => {
  vi.doUnmock('../src/i18n/dictionaries/es');
  vi.doUnmock('../src/config/profile');
  if (previous === undefined) delete process.env.CONTENT_SOURCE;
  else process.env.CONTENT_SOURCE = previous;
});

describe('release content gate', () => {
  it('rejects a content source other than real', async () => {
    process.env.CONTENT_SOURCE = 'fixtures';
    const report = await checkContentDirectory(undefined, true);
    expect(report.exitCode).not.toBe(0);
    expect(report.lines.join('\n')).toContain('CONTENT_SOURCE debe ser real');
  });

  it('rejects [FIXTURE] in a dictionary', async () => {
    vi.doMock('../src/i18n/dictionaries/es', () => ({ es: { sample: '[FIXTURE] CV pendiente' } }));
    process.env.CONTENT_SOURCE = 'real';
    const report = await checkContentDirectory(undefined, true);
    expect(report.exitCode).not.toBe(0);
    expect(report.lines.join('\n')).toContain('diccionarios contienen [FIXTURE]');
  });

  it('rejects configured CVs that do not exist', async () => {
    vi.doMock('../src/config/profile', () => ({
      getProfile: () => ({ cv: { es: '/cv-missing-es.pdf', en: '/cv-missing-en.pdf' } }),
    }));
    process.env.CONTENT_SOURCE = 'real';
    const report = await checkContentDirectory(undefined, true);
    expect(report.lines.join('\n')).toContain('falta public/cv-missing-es.pdf');
    expect(report.lines.join('\n')).toContain('falta public/cv-missing-en.pdf');
  });

  it('real dictionaries contain no [FIXTURE] marker', () => {
    expect(JSON.stringify(es)).not.toContain('[FIXTURE]');
    expect(JSON.stringify(en)).not.toContain('[FIXTURE]');
  });
});

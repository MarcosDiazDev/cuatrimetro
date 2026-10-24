import { describe, expect, it } from 'vitest';
import { validarPasantia, validarUmbrales } from './reglas.js';

const VALIDAS = {
  aprobar: '70',
  notify: '88',
  gpaBeca: '3.8',
  pisoMateria: '80',
  objetivos: { a: '90', b: '80', c: '70' },
  avisarPiso: true,
};

describe('validarUmbrales', () => {
  it('convierte los textos válidos en números', () => {
    const resultado = validarUmbrales(VALIDAS);

    expect(resultado.valida).toBe(true);
    expect(resultado.umbrales).toEqual({
      aprobar: 70,
      notify: 88,
      gpaBeca: 3.8,
      pisoMateria: 80,
      objetivos: { a: 90, b: 80, c: 70 },
      avisarPiso: true,
    });
  });

  it('acepta coma decimal', () => {
    const resultado = validarUmbrales({ ...VALIDAS, gpaBeca: '3,75' });

    expect(resultado.valida).toBe(true);
    expect(resultado.umbrales.gpaBeca).toBe(3.75);
  });

  it('rechaza notas fuera de 0–100', () => {
    const resultado = validarUmbrales({ ...VALIDAS, aprobar: '101', pisoMateria: '-1' });

    expect(resultado.valida).toBe(false);
    expect(resultado.errores.aprobar).toMatch('entre 0 y 100');
    expect(resultado.errores.pisoMateria).toMatch('entre 0 y 100');
  });

  it('rechaza un GPA fuera de 0–4', () => {
    const resultado = validarUmbrales({ ...VALIDAS, gpaBeca: '4.1' });

    expect(resultado.valida).toBe(false);
    expect(resultado.errores.gpaBeca).toMatch('entre 0 y 4');
  });

  it('rechaza valores vacíos o no numéricos', () => {
    const resultado = validarUmbrales({ ...VALIDAS, notify: '', gpaBeca: 'abc' });

    expect(resultado.valida).toBe(false);
    expect(resultado.errores.notify).toBeTruthy();
    expect(resultado.errores.gpaBeca).toBeTruthy();
  });

  it('exige objetivos de mayor a menor', () => {
    const resultado = validarUmbrales({
      ...VALIDAS,
      objetivos: { a: '70', b: '80', c: '60' },
    });

    expect(resultado.valida).toBe(false);
    expect(resultado.errores.objetivos).toMatch('A ≥ B ≥ C');
  });

  it('devuelve los errores de todos los campos a la vez', () => {
    const resultado = validarUmbrales({});

    expect(resultado.valida).toBe(false);
    expect(Object.keys(resultado.errores)).toEqual(
      expect.arrayContaining([
        'aprobar',
        'notify',
        'gpaBeca',
        'pisoMateria',
        'objetivoA',
        'objetivoB',
        'objetivoC',
      ]),
    );
  });
});

describe('validarPasantia', () => {
  it('acepta horas dentro del total', () => {
    expect(validarPasantia('120', 400)).toBeNull();
    expect(validarPasantia(0, 400)).toBeNull();
    expect(validarPasantia(400, 400)).toBeNull();
  });

  it('rechaza horas negativas, fuera del total o vacías', () => {
    expect(validarPasantia('-1', 400)).toMatch('entre 0 y 400');
    expect(validarPasantia('401', 400)).toMatch('entre 0 y 400');
    expect(validarPasantia('', 400)).toMatch('entre 0 y 400');
  });
});

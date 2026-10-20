import { describe, it, expect } from 'vitest';
import {
  GPA_BECA,
  alcanzaBeca,
  creditosParaBeca,
  guardianBeca,
  margenBeca,
  puntosFaltantes,
} from './beca.js';

/** Acumulado con los datos del plan: 146 puntos entre 39 créditos (GPA 3.74). */
const ACUMULADO = { puntos: 146, creditos: 39, gpa: 146 / 39 };

describe('margenBeca', () => {
  it('es positivo cuando el GPA supera el umbral', () => {
    expect(margenBeca(3.9)).toBeCloseTo(0.1, 5);
  });

  it('es negativo cuando el GPA queda por debajo', () => {
    expect(margenBeca(3.74)).toBeCloseTo(-0.06, 5);
  });

  it('sin GPA devuelve null', () => {
    expect(margenBeca(null)).toBeNull();
  });

  it('acepta un umbral propio', () => {
    expect(margenBeca(3.9, 3.5)).toBeCloseTo(0.4, 5);
  });
});

describe('alcanzaBeca', () => {
  it('alcanza en el umbral o por encima', () => {
    expect(alcanzaBeca(GPA_BECA)).toBe(true);
    expect(alcanzaBeca(3.9)).toBe(true);
  });

  it('no alcanza por debajo o sin GPA', () => {
    expect(alcanzaBeca(3.74)).toBe(false);
    expect(alcanzaBeca(null)).toBe(false);
  });
});

describe('puntosFaltantes', () => {
  it('calcula los puntos que faltan para el umbral', () => {
    expect(puntosFaltantes(ACUMULADO)).toBeCloseTo(2.2, 5);
  });

  it('no es negativo si ya se alcanza', () => {
    expect(puntosFaltantes({ puntos: 160, creditos: 40 })).toBe(0);
  });

  it('sin datos es 0', () => {
    expect(puntosFaltantes({})).toBe(0);
  });
});

describe('creditosParaBeca', () => {
  it('calcula los 11 créditos en A del plan', () => {
    expect(creditosParaBeca(ACUMULADO)).toBeCloseTo(11, 5);
  });

  it('no hace falta nada si ya se alcanza', () => {
    expect(creditosParaBeca({ puntos: 152, creditos: 40 })).toBe(0);
  });

  it('sin datos devuelve null', () => {
    expect(creditosParaBeca({})).toBeNull();
  });

  it('devuelve null si la nota no puede superar el umbral', () => {
    expect(creditosParaBeca(ACUMULADO, { puntosNuevaMateria: 3 })).toBeNull();
  });

  it('respeta un umbral y una nota propios', () => {
    expect(creditosParaBeca(ACUMULADO, { umbral: 3.9 })).toBeCloseTo(61, 5);
  });
});

describe('guardianBeca', () => {
  it('junta el margen, lo que alcanza y lo que falta', () => {
    const guardian = guardianBeca(ACUMULADO);

    expect(guardian.gpa).toBeCloseTo(3.74, 2);
    expect(guardian.umbral).toBe(GPA_BECA);
    expect(guardian.margen).toBeCloseTo(-0.06, 2);
    expect(guardian.alcanza).toBe(false);
    expect(guardian.puntosFaltantes).toBeCloseTo(2.2, 5);
    expect(guardian.creditosEnA).toBeCloseTo(11, 5);
  });

  it('sin datos queda todo en null o en cero', () => {
    expect(guardianBeca({})).toEqual({
      gpa: null,
      umbral: GPA_BECA,
      margen: null,
      alcanza: false,
      puntosFaltantes: 0,
      creditosEnA: null,
    });
  });
});

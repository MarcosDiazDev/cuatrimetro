import { describe, it, expect } from 'vitest';
import { PUNTOS_MAXIMOS } from './beca.js';
import {
  NOTA_POR_LETRA,
  materiaFutura,
  promedioNecesario,
  simular,
  simularLetra,
  simulador,
} from './simulador.js';

/** Acumulado del plan: 146 puntos de GPA y 3715.5 de notas entre 39 créditos. */
const ACUMULADO = { creditos: 39, puntos: 146, sumaNotas: 3715.5 };

describe('simular', () => {
  it('sin hipótesis devuelve el mismo estado', () => {
    const resultado = simular(ACUMULADO, []);

    expect(resultado.creditos).toBe(39);
    expect(resultado.puntos).toBe(146);
    expect(Number(resultado.gpa.toFixed(2))).toBe(3.74);
    expect(Number(resultado.promedio.toFixed(1))).toBe(95.3);
  });

  it('sube a 3.8 con 11 créditos en A', () => {
    const hipotesis = Array.from({ length: 11 }, () => materiaFutura(1, 95));

    const resultado = simular(ACUMULADO, hipotesis);

    expect(resultado.creditos).toBe(50);
    expect(resultado.puntos).toBe(190);
    expect(Number(resultado.gpa.toFixed(2))).toBe(3.8);
  });

  it('mezcla varias letras y recalcula promedio y GPA', () => {
    const resultado = simular(ACUMULADO, [materiaFutura(4, 95), materiaFutura(4, 85)]);

    expect(resultado.creditos).toBe(47);
    expect(resultado.puntos).toBe(146 + 16 + 12);
    expect(Number(resultado.gpa.toFixed(3))).toBe(Number((174 / 47).toFixed(3)));
  });

  it('sin créditos devuelve null', () => {
    expect(simular({}, [])).toEqual({
      creditos: 0,
      puntos: 0,
      sumaNotas: 0,
      promedio: null,
      gpa: null,
    });
  });
});

describe('simularLetra', () => {
  it('usa la nota representativa de la letra', () => {
    const resultado = simularLetra({ creditos: 0, puntos: 0, sumaNotas: 0 }, 5, 'A');

    expect(resultado.puntos).toBe(4 * 5);
    expect(resultado.sumaNotas).toBe(NOTA_POR_LETRA.A * 5);
  });
});

describe('promedioNecesario', () => {
  it('con 11 créditos futuros hace falta un 4.0', () => {
    expect(promedioNecesario(ACUMULADO, 11, 3.8)).toBeCloseTo(4, 5);
  });

  it('con 10 créditos ya no alcanza ni con 4.0', () => {
    expect(promedioNecesario(ACUMULADO, 10, 3.8)).toBeNull();
  });

  it('devuelve 0 si el objetivo ya está asegurado de sobra', () => {
    expect(promedioNecesario(ACUMULADO, 10, 2.5)).toBe(0);
  });

  it('calcula un objetivo más exigente', () => {
    expect(promedioNecesario(ACUMULADO, 10, 3.5)).toBeCloseTo(2.55, 5);
    expect(promedioNecesario({ creditos: 0, puntos: 0 }, 10, 3.5)).toBeCloseTo(3.5, 5);
  });

  it('sin créditos futuros devuelve null', () => {
    expect(promedioNecesario(ACUMULADO, 0, 3.8)).toBeNull();
  });

  it('nunca pide más que la nota máxima', () => {
    expect(promedioNecesario({ creditos: 0, puntos: 0 }, 10, 3.9)).toBeCloseTo(3.9, 5);
    expect(promedioNecesario({ creditos: 0, puntos: 0 }, 10, 4.1)).toBeNull();
    expect(PUNTOS_MAXIMOS).toBe(4);
  });
});

describe('simulador', () => {
  it('junta el resultado y lo que hace falta', () => {
    const resultado = simulador(ACUMULADO, [materiaFutura(11, 95)], { objetivo: 3.8 });

    expect(resultado.resultado.gpa).toBeCloseTo(3.8, 5);
    expect(resultado.necesario).toBeCloseTo(4, 5);
  });

  it('sin objetivo no calcula lo necesario', () => {
    expect(simulador(ACUMULADO, [materiaFutura(4, 95)]).necesario).toBeNull();
  });
});

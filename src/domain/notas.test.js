import { describe, it, expect } from 'vitest';
import {
  PLANTILLA_POR_DEFECTO,
  alcanza,
  necesarioPara,
  notaActual,
  plantillaCompleta,
  plantillaPorDefecto,
  puntosAsegurados,
  puntosEvaluados,
  puntosPlantilla,
  puntosRestantes,
  resumenMateria,
  semáforo,
  techo,
} from './notas.js';

/** Evaluaciones del criterio de terminado: un parcial de 20 de 30 en el Periodo 1. */
const PARCIAL_20_DE_30 = [
  {
    id: 'e1',
    periodo: 1,
    tipo: 'parcial',
    nombre: 'Parcial 1',
    posibles: 30,
    obtenidos: 20,
    fecha: '2026-09-15',
  },
];

describe('plantillaPorDefecto', () => {
  it('reparte los 100 puntos 30/30/40', () => {
    expect(plantillaPorDefecto()).toEqual({ parciales: 30, final: 30, otros: 40 });
  });

  it('devuelve una copia que no toca la constante', () => {
    const plantilla = plantillaPorDefecto();
    plantilla.parciales = 99;
    expect(PLANTILLA_POR_DEFECTO.parciales).toBe(30);
    expect(plantillaPorDefecto().parciales).toBe(30);
  });
});

describe('plantillaCompleta', () => {
  it('con null devuelve la de por defecto', () => {
    expect(plantillaCompleta(null)).toEqual({ parciales: 30, final: 30, otros: 40 });
  });

  it('rellena solo los campos que falten', () => {
    expect(plantillaCompleta({ parciales: 20 })).toEqual({ parciales: 20, final: 30, otros: 40 });
  });
});

describe('puntos de la plantilla y las evaluaciones', () => {
  it('la plantilla por defecto suma 100', () => {
    expect(puntosPlantilla(null)).toBe(100);
    expect(puntosPlantilla({ parciales: 20, final: 30, otros: 50 })).toBe(100);
  });

  it('asegurados es la suma de lo obtenido y evaluados la de lo posible', () => {
    expect(puntosAsegurados(PARCIAL_20_DE_30)).toBe(20);
    expect(puntosEvaluados(PARCIAL_20_DE_30)).toBe(30);
  });

  it('sin evaluaciones no hay puntos de ninguno de los dos', () => {
    expect(puntosAsegurados([])).toBe(0);
    expect(puntosEvaluados([])).toBe(0);
  });

  it('los restantes son el total menos lo evaluado, y nunca bajan de 0', () => {
    expect(puntosRestantes(null, PARCIAL_20_DE_30)).toBe(70);
    const de_mas = [{ posibles: 130, obtenidos: 10 }];
    expect(puntosRestantes(null, de_mas)).toBe(0);
  });

  it('el techo es lo asegurado más lo que queda', () => {
    expect(techo(20, 70)).toBe(90);
  });
});

describe('necesarioPara', () => {
  const asegurados = 20;
  const restantes = 70;

  it('reproduce el criterio de terminado: 70, 60 y 50 para 90, 80 y 70', () => {
    expect(necesarioPara(asegurados, restantes, 90)).toBe(70);
    expect(necesarioPara(asegurados, restantes, 80)).toBe(60);
    expect(necesarioPara(asegurados, restantes, 70)).toBe(50);
  });

  it('es 0 cuando el objetivo ya está asegurado', () => {
    expect(necesarioPara(85, 15, 80)).toBe(0);
  });

  it('es null cuando el objetivo no cabe en lo que queda', () => {
    expect(necesarioPara(20, 70, 95)).toBeNull();
    expect(alcanza(20, 70, 90)).toBe(true);
    expect(alcanza(20, 70, 95)).toBe(false);
  });
});

describe('notaActual', () => {
  it('es el porcentaje obtenido de lo evaluado', () => {
    expect(notaActual(20, 30)).toBeCloseTo(66.67, 1);
  });

  it('es null mientras no se haya evaluado nada', () => {
    expect(notaActual(0, 0)).toBeNull();
  });
});

describe('semáforo', () => {
  it('verde en el piso o más, amarillo si aprueba, rojo si no', () => {
    expect(semáforo(80)).toBe('verde');
    expect(semáforo(95)).toBe('verde');
    expect(semáforo(79)).toBe('amarillo');
    expect(semáforo(70)).toBe('amarillo');
    expect(semáforo(69)).toBe('rojo');
  });

  it('sin nota todavía no hay semáforo', () => {
    expect(semáforo(null)).toBe('sin-datos');
  });

  it('respeta un piso y un umbral distintos', () => {
    expect(semáforo(75, { piso: 75, aprobar: 70 })).toBe('verde');
    expect(semáforo(75, { piso: 80, aprobar: 70 })).toBe('amarillo');
  });
});

describe('resumenMateria', () => {
  it('con 20 de 30 en el Periodo 1 da techo 90 y necesita 70, 60 y 50', () => {
    const resumen = resumenMateria(null, PARCIAL_20_DE_30);
    expect(resumen.asegurados).toBe(20);
    expect(resumen.evaluados).toBe(30);
    expect(resumen.restantes).toBe(70);
    expect(resumen.techo).toBe(90);
    expect(resumen.nota).toBeCloseTo(66.67, 1);
    expect(resumen.objetivos.a).toEqual({ objetivo: 90, necesario: 70, alcanza: true });
    expect(resumen.objetivos.b).toEqual({ objetivo: 80, necesario: 60, alcanza: true });
    expect(resumen.objetivos.c).toEqual({ objetivo: 70, necesario: 50, alcanza: true });
  });

  it('respeta objetivos personalizados', () => {
    const resumen = resumenMateria(null, PARCIAL_20_DE_30, { a: 95 });
    expect(resumen.objetivos.a).toEqual({ objetivo: 95, necesario: null, alcanza: false });
  });
});

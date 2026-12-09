import { describe, expect, it } from 'vitest';
import {
  HITOS_CARRERA,
  historialCuatrimestres,
  hitosCarrera,
  logrosMotivacion,
  rachaCuatrimestres,
  resumenMotivacion,
} from './historial.js';

const materias = [
  { codigo: 'TDS-001', nombre: 'Materia 1', creditos: 4 },
  { codigo: 'TDS-002', nombre: 'Materia 2', creditos: 2 },
  { codigo: 'TDS-003', nombre: 'Materia 3', creditos: 3 },
  { codigo: 'TDS-004', nombre: 'Materia 4', creditos: 1 },
  { codigo: 'TDS-005', nombre: 'Materia 5', creditos: 5 },
  { codigo: 'TDS-006', nombre: 'Materia 6', creditos: 5 },
];

const cursadas = [
  {
    codigo: 'TDS-001',
    estado: 'aprobada',
    notaFinal: 90,
    cuatrimestreCursado: '2026-1',
  },
  {
    codigo: 'TDS-002',
    estado: 'aprobada',
    notaFinal: 70,
    cuatrimestreCursado: '2026-1',
  },
  {
    codigo: 'TDS-003',
    estado: 'aprobada',
    notaFinal: 100,
    cuatrimestreCursado: '2026-2',
  },
  {
    codigo: 'TDS-004',
    estado: 'en curso',
    notaFinal: null,
    cuatrimestreCursado: '2026-2',
    evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 20, obtenidos: 20 }],
  },
  {
    codigo: 'TDS-005',
    estado: 'aprobada',
    notaFinal: 95,
    cuatrimestreCursado: '2026-3',
  },
];

describe('historial por cuatrimestre', () => {
  it('ordena los periodos y calcula promedios acumulados ponderados', () => {
    const historial = historialCuatrimestres(cursadas, materias);

    expect(historial.map((fila) => fila.cuatrimestre)).toEqual(['2026-1', '2026-2', '2026-3']);
    expect(historial[0]).toMatchObject({ creditos: 6, abierto: false, notify: true });
    expect(historial[0].promedio).toBeCloseTo(500 / 6, 6);
    expect(historial[1]).toMatchObject({ creditos: 4, abierto: true, notify: false });
    expect(historial[1].promedio).toBeCloseTo(100, 6);
    expect(historial[2].promedioAcumulado).toBeCloseTo(1375 / 15, 6);
    expect(historial[2].gpaAcumulado).toBeCloseTo(56 / 15, 6);
  });

  it('respeta un umbral de notify distinto', () => {
    const historial = historialCuatrimestres(cursadas, materias, { umbralNotify: 80 });

    expect(historial[0].notify).toBe(false);
  });
});

describe('hitos de carrera', () => {
  it('calcula créditos objetivo y el cuatrimestre en que se alcanzan', () => {
    const hitos = hitosCarrera(cursadas, materias);

    expect(HITOS_CARRERA).toEqual([25, 50, 75, 100]);
    expect(hitos.map((hito) => hito.creditosMeta)).toEqual([5, 10, 15, 20]);
    expect(hitos[0]).toMatchObject({
      alcanzado: true,
      alcanzadoEn: '2026-1',
      faltan: 0,
    });
    expect(hitos[1]).toMatchObject({
      alcanzado: true,
      alcanzadoEn: '2026-3',
      faltan: 0,
    });
    expect(hitos[2]).toMatchObject({
      alcanzado: false,
      alcanzadoEn: null,
      faltan: 1,
    });
  });
});

describe('rachas', () => {
  it('cuenta solo cuatrimestres cerrados y no deja que el abierto rompa la racha', () => {
    const racha = rachaCuatrimestres(
      [
        { cuatrimestre: '2025-3', abierto: false, promedio: 90 },
        { cuatrimestre: '2026-1', abierto: false, promedio: 87 },
        { cuatrimestre: '2026-2', abierto: false, promedio: 92 },
        { cuatrimestre: '2026-3', abierto: true, promedio: 100 },
        { cuatrimestre: '2026-4', abierto: false, promedio: 95 },
      ],
      { umbral: 88 },
    );

    expect(racha).toEqual({ actual: 2, maxima: 2, umbral: 88 });
  });

  it('sin cuatrimestres cerrados devuelve cero', () => {
    expect(rachaCuatrimestres([], { umbral: 88 })).toEqual({
      actual: 0,
      maxima: 0,
      umbral: 88,
    });
  });
});

describe('logros', () => {
  it('desbloquea los logros que cumplen sus reglas', () => {
    const logros = logrosMotivacion({
      historial: [
        { abierto: false, gpa: 4, notify: false, materias: [{ nota: 100 }] },
        { abierto: false, gpa: 4, notify: false, materias: [{ nota: 95 }] },
        { abierto: false, gpa: 4, notify: false, materias: [{ nota: 90 }] },
      ],
      hitos: [
        { porcentaje: 25, creditosMeta: 5, alcanzado: true },
        { porcentaje: 50, creditosMeta: 10, alcanzado: true },
        { porcentaje: 75, creditosMeta: 15, alcanzado: false },
        { porcentaje: 100, creditosMeta: 20, alcanzado: false },
      ],
      racha: { actual: 3, maxima: 3, umbral: 88 },
      creditos: { aprobados: 10 },
    });
    const porId = Object.fromEntries(logros.map((logro) => [logro.id, logro]));

    expect(porId['primer-paso'].conseguido).toBe(true);
    expect(porId['primer-cuatrimestre'].conseguido).toBe(true);
    expect(porId['hito-25'].conseguido).toBe(true);
    expect(porId['hito-75'].conseguido).toBe(false);
    expect(porId['cuatrimestre-perfecto'].conseguido).toBe(true);
    expect(porId['nota-perfecta'].conseguido).toBe(true);
    expect(porId['beca-intacta'].conseguido).toBe(true);
    expect(porId['racha-3'].conseguido).toBe(true);
    expect(porId['racha-5'].conseguido).toBe(false);
  });
});

describe('resumen de motivación', () => {
  it('reúne historial, hitos, racha, logros y acumulado', () => {
    const resumen = resumenMotivacion(cursadas, materias);

    expect(resumen.historial).toHaveLength(3);
    expect(resumen.creditos).toMatchObject({ aprobados: 14, total: 20, porcentaje: 70 });
    expect(resumen.acumulado.promedio).toBeCloseTo(1375 / 15, 6);
    expect(resumen.acumulado.gpa).toBeCloseTo(56 / 15, 6);
    expect(resumen.notificaciones).toEqual({ cantidad: 1, maximo: 3, perdida: false });
    expect(resumen.logros).toHaveLength(11);
  });

  it('trabaja con un expediente vacío', () => {
    const resumen = resumenMotivacion([], []);

    expect(resumen.historial).toEqual([]);
    expect(resumen.acumulado).toEqual({ promedio: null, gpa: null });
    expect(resumen.creditos).toMatchObject({ aprobados: 0, total: 0, porcentaje: 0 });
    expect(resumen.logros.every((logro) => !logro.conseguido)).toBe(true);
  });
});

import { describe, it, expect } from 'vitest';
import {
  MAXIMO_NOTIFY,
  UMBRAL_NOTIFY,
  agruparPorCuatrimestre,
  contarNotify,
  cuatrimestresAbiertos,
  esNotify,
  gpa,
  materiasCalificadas,
  promedioBase100,
  puntosGpa,
  resumenAcumulado,
  resumenCuatrimestres,
  resumenNotify,
  resumenPromedios,
  sumaNotas,
} from './promedios.js';

/** Materias del pensum usadas en las pruebas, con sus créditos. */
const MATERIAS = [
  { codigo: 'TI-101', creditos: 4 },
  { codigo: 'TDS-001', creditos: 4 },
  { codigo: 'HIS-101', creditos: 3 },
  { codigo: 'ESP-101', creditos: 4 },
  { codigo: 'MAT-001', creditos: 5 },
  { codigo: 'OAI-001', creditos: 1 },
  { codigo: 'CBG-110', creditos: 3 },
  { codigo: 'ING-001', creditos: 0 },
  { codigo: 'CBG-010', creditos: 0 },
  { codigo: 'MAT-101', creditos: 5 },
  { codigo: 'TDS-002', creditos: 4 },
  { codigo: 'HIS-102', creditos: 3 },
  { codigo: 'CBG-115', creditos: 3 },
  { codigo: 'TDS-101', creditos: 4 },
  { codigo: 'TI-115', creditos: 4 },
];

/** Cursada aprobada, con la nota y el cuatrimestre indicados. */
function aprobada(codigo, nota, cuatrimestre) {
  return { codigo, estado: 'aprobada', notaFinal: nota, cuatrimestreCursado: cuatrimestre };
}

/**
 * Datos construidos para reproducir los totales del plan de pruebas: primer
 * cuatrimestre con 86 puntos y 24 créditos (GPA 3.58, promedio 93.5), segundo
 * con 60 puntos y 15 créditos (GPA 4.00, promedio 98.1), y acumulado 3.74 / 95.3.
 */
const CURSADAS = [
  aprobada('TI-101', 100, '2026-1'),
  aprobada('TDS-001', 100, '2026-1'),
  aprobada('HIS-101', 100, '2026-1'),
  aprobada('ESP-101', 85, '2026-1'),
  aprobada('MAT-001', 84, '2026-1'),
  aprobada('OAI-001', 84, '2026-1'),
  aprobada('CBG-110', 100, '2026-1'),
  aprobada('ING-001', 95, '2026-1'),
  aprobada('CBG-010', 90, '2026-1'),
  aprobada('MAT-101', 98, '2026-2'),
  aprobada('TDS-002', 98, '2026-2'),
  aprobada('HIS-102', 98, '2026-2'),
  aprobada('CBG-115', 98.5, '2026-2'),
  { codigo: 'TDS-101', estado: 'en curso', notaFinal: null, cuatrimestreCursado: '2026-2' },
  { codigo: 'TI-115', estado: 'retirada', notaFinal: null, cuatrimestreCursado: '2026-2' },
];

describe('materiasCalificadas', () => {
  it('cruza la cursada con su pensum y se queda con las que tienen nota', () => {
    const calificadas = materiasCalificadas(CURSADAS, MATERIAS);

    expect(calificadas).toHaveLength(11);
    expect(calificadas[0]).toEqual({
      codigo: 'TI-101',
      cuatrimestre: '2026-1',
      creditos: 4,
      nota: 100,
      enCurso: false,
    });
  });

  it('puede dejar fuera las materias en curso para leer solo lo cerrado', () => {
    const cursadas = [
      aprobada('TI-101', 100, '2026-1'),
      {
        codigo: 'TDS-101',
        estado: 'en curso',
        notaFinal: null,
        cuatrimestreCursado: '2026-2',
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 }],
      },
    ];

    expect(materiasCalificadas(cursadas, MATERIAS)).toHaveLength(2);
    expect(materiasCalificadas(cursadas, MATERIAS, { incluirEnCurso: false })).toEqual([
      {
        codigo: 'TI-101',
        cuatrimestre: '2026-1',
        creditos: 4,
        nota: 100,
        enCurso: false,
      },
    ]);
  });

  it('incluye las materias en curso con evaluaciones y su nota actual', () => {
    const cursadas = [
      {
        codigo: 'TDS-101',
        estado: 'en curso',
        notaFinal: null,
        cuatrimestreCursado: '2026-2',
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 }],
      },
    ];

    const calificadas = materiasCalificadas(cursadas, MATERIAS);

    expect(calificadas).toEqual([
      {
        codigo: 'TDS-101',
        cuatrimestre: '2026-2',
        creditos: 4,
        nota: 50,
        enCurso: true,
      },
    ]);
  });

  it('descarta en curso, retiradas, sin nota y materias de 0 créditos', () => {
    const codigos = materiasCalificadas(CURSADAS, MATERIAS).map((materia) => materia.codigo);

    expect(codigos).not.toContain('TDS-101');
    expect(codigos).not.toContain('TI-115');
    expect(codigos).not.toContain('ING-001');
    expect(codigos).not.toContain('CBG-010');
  });

  it('incluye las reprobadas, que cuentan con sus puntos de F', () => {
    const cursadas = [
      { codigo: 'TI-101', estado: 'reprobada', notaFinal: 60, cuatrimestreCursado: '2026-1' },
    ];

    const calificadas = materiasCalificadas(cursadas, MATERIAS);

    expect(calificadas).toEqual([
      { codigo: 'TI-101', cuatrimestre: '2026-1', creditos: 4, nota: 60, enCurso: false },
    ]);
  });
});

describe('cuatrimestresAbiertos', () => {
  it('junta los cuatrimestres con materias en curso', () => {
    expect(cuatrimestresAbiertos(CURSADAS)).toEqual(new Set(['2026-2']));
  });

  it('sin materias en curso devuelve un conjunto vacío', () => {
    expect(cuatrimestresAbiertos([aprobada('TI-101', 90, '2026-1')])).toEqual(new Set());
  });
});

describe('promedioBase100', () => {
  it('pondera las notas por créditos', () => {
    const calificadas = [
      { nota: 90, creditos: 4 },
      { nota: 80, creditos: 1 },
    ];

    expect(promedioBase100(calificadas)).toBe(88);
  });

  it('devuelve null si no hay materias calificadas', () => {
    expect(promedioBase100([])).toBeNull();
  });

  it('cuenta una reprobada con su nota', () => {
    const calificadas = [
      { nota: 100, creditos: 4 },
      { nota: 60, creditos: 4 },
    ];

    expect(promedioBase100(calificadas)).toBe(80);
  });
});

describe('gpa', () => {
  it('pondera los puntos de la letra por créditos', () => {
    const calificadas = [
      { nota: 95, creditos: 4 },
      { nota: 85, creditos: 1 },
    ];

    expect(gpa(calificadas)).toBe(3.8);
  });

  it('suma cero puntos por una reprobada', () => {
    const calificadas = [
      { nota: 95, creditos: 4 },
      { nota: 60, creditos: 4 },
    ];

    expect(gpa(calificadas)).toBe(2);
  });

  it('devuelve null si no hay materias calificadas', () => {
    expect(gpa([])).toBeNull();
  });
});

describe('puntosGpa', () => {
  it('suma los puntos de la letra por créditos', () => {
    const calificadas = [
      { nota: 95, creditos: 4 },
      { nota: 85, creditos: 1 },
      { nota: 60, creditos: 3 },
    ];

    expect(puntosGpa(calificadas)).toBe(19);
  });

  it('sin materias calificadas devuelve 0', () => {
    expect(puntosGpa([])).toBe(0);
  });
});

describe('sumaNotas', () => {
  it('suma las notas ponderadas por créditos', () => {
    const calificadas = [
      { nota: 90, creditos: 4 },
      { nota: 80, creditos: 1 },
    ];

    expect(sumaNotas(calificadas)).toBe(440);
  });

  it('sin materias calificadas devuelve 0', () => {
    expect(sumaNotas([])).toBe(0);
  });
});

describe('agruparPorCuatrimestre', () => {
  it('agrupa por cuatrimestre cursado y los ordena', () => {
    const calificadas = materiasCalificadas(
      [aprobada('MAT-101', 98, '2026-2'), aprobada('TI-101', 100, '2026-1')],
      MATERIAS,
    );

    const grupos = agruparPorCuatrimestre(calificadas);

    expect(grupos.map((grupo) => grupo.cuatrimestre)).toEqual(['2026-1', '2026-2']);
    expect(grupos[0].materias).toHaveLength(1);
    expect(grupos[1].materias[0].codigo).toBe('MAT-101');
  });
});

describe('resumenCuatrimestres', () => {
  it('reproduce el promedio y el GPA de cada cuatrimestre del plan', () => {
    const resumen = resumenCuatrimestres(CURSADAS, MATERIAS);

    expect(resumen).toHaveLength(2);

    expect(resumen[0].cuatrimestre).toBe('2026-1');
    expect(resumen[0].creditos).toBe(24);
    expect(resumen[0].gpa.toFixed(2)).toBe('3.58');
    expect(resumen[0].promedio).toBeCloseTo(93.5, 5);
    expect(resumen[0].abierto).toBe(false);

    expect(resumen[1].cuatrimestre).toBe('2026-2');
    expect(resumen[1].creditos).toBe(15);
    expect(resumen[1].gpa).toBe(4);
    expect(resumen[1].promedio).toBeCloseTo(98.1, 5);
    expect(resumen[1].abierto).toBe(true);
  });

  it('marca notify en los cuatrimestres por debajo del umbral', () => {
    const resumen = resumenCuatrimestres(CURSADAS, MATERIAS);

    expect(resumen[0].notify).toBe(false);
    expect(resumen[1].notify).toBe(false);
  });

  it('no genera notify mientras el cuatrimestre sigue abierto', () => {
    const enCurso = {
      codigo: 'TDS-101',
      estado: 'en curso',
      notaFinal: null,
      cuatrimestreCursado: '2026-1',
      evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 }],
    };
    const abierta = [aprobada('TI-101', 80, '2026-1'), enCurso];

    const conEnCurso = resumenCuatrimestres(abierta, MATERIAS);
    const cerrada = resumenCuatrimestres([aprobada('TI-101', 80, '2026-1')], MATERIAS);

    expect(conEnCurso[0].abierto).toBe(true);
    expect(conEnCurso[0].notify).toBe(false);
    expect(cerrada[0].abierto).toBe(false);
    expect(cerrada[0].notify).toBe(true);
  });

  it('respeta un umbral de notify distinto', () => {
    const resumen = resumenCuatrimestres(CURSADAS, MATERIAS, { umbralNotify: 96 });

    expect(resumen[0].notify).toBe(true);
    expect(resumen[1].notify).toBe(false);
  });
});

describe('esNotify', () => {
  it('marca los promedios por debajo del umbral', () => {
    expect(esNotify(UMBRAL_NOTIFY - 0.1)).toBe(true);
    expect(esNotify(UMBRAL_NOTIFY)).toBe(false);
  });

  it('sin promedio no genera notify', () => {
    expect(esNotify(null)).toBe(false);
  });

  it('acepta un umbral propio', () => {
    expect(esNotify(90, 95)).toBe(true);
  });
});

describe('contarNotify / resumenNotify', () => {
  const conNotify = (cuatrimestre, notify) => ({
    cuatrimestre,
    creditos: 4,
    promedio: notify ? 80 : 95,
    gpa: notify ? 2.5 : 3.5,
    abierto: false,
    notify,
  });

  it('cuenta cuántos cuatrimestres generaron notify', () => {
    expect(contarNotify(resumenCuatrimestres(CURSADAS, MATERIAS))).toBe(0);
    expect(contarNotify([conNotify('2026-1', true), conNotify('2026-2', false)])).toBe(1);
  });

  it('lleva el contador frente al máximo de 3', () => {
    expect(resumenNotify([])).toEqual({ cantidad: 0, maximo: MAXIMO_NOTIFY, perdida: false });
    expect(resumenNotify([conNotify('a', true), conNotify('b', true)])).toEqual({
      cantidad: 2,
      maximo: 3,
      perdida: false,
    });
    expect(
      resumenNotify([conNotify('a', true), conNotify('b', true), conNotify('c', true)]).perdida,
    ).toBe(true);
  });
});

describe('resumenAcumulado', () => {
  it('reproduce el GPA y el promedio acumulados del plan', () => {
    const acumulado = resumenAcumulado(CURSADAS, MATERIAS);

    expect(acumulado.creditos).toBe(39);
    expect(acumulado.puntos).toBe(146);
    expect(acumulado.sumaNotas).toBeCloseTo(3715.5, 5);
    expect(Number(acumulado.gpa.toFixed(2))).toBe(3.74);
    expect(Number(acumulado.promedio.toFixed(1))).toBe(95.3);
  });

  it('las materias de 0 créditos no cambian el GPA', () => {
    const sinCeroCreditos = CURSADAS.filter(
      (cursada) => cursada.codigo !== 'ING-001' && cursada.codigo !== 'CBG-010',
    );

    expect(resumenAcumulado(sinCeroCreditos, MATERIAS)).toEqual(
      resumenAcumulado(CURSADAS, MATERIAS),
    );
  });

  it('sin materias calificadas devuelve ceros y null', () => {
    expect(resumenAcumulado([], MATERIAS)).toEqual({
      creditos: 0,
      puntos: 0,
      sumaNotas: 0,
      promedio: null,
      gpa: null,
    });
  });

  it('va calculando el GPA con la nota actual de las materias en curso', () => {
    const cursadas = [
      aprobada('TI-101', 100, '2026-1'),
      {
        codigo: 'TDS-101',
        estado: 'en curso',
        notaFinal: null,
        cuatrimestreCursado: '2026-2',
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 }],
      },
    ];

    const acumulado = resumenAcumulado(cursadas, MATERIAS);

    expect(acumulado.creditos).toBe(8);
    expect(acumulado.promedio).toBe(75);
    expect(acumulado.gpa).toBe(2);
  });

  it('puede calcular el acumulado solo con notas finales', () => {
    const cursadas = [
      aprobada('TI-101', 100, '2026-1'),
      {
        codigo: 'TDS-101',
        estado: 'en curso',
        notaFinal: null,
        cuatrimestreCursado: '2026-2',
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 }],
      },
    ];

    const final = resumenAcumulado(cursadas, MATERIAS, { incluirEnCurso: false });

    expect(final.creditos).toBe(4);
    expect(final.promedio).toBe(100);
    expect(final.gpa).toBe(4);
  });
});

describe('resumenPromedios', () => {
  it('junta el resumen por cuatrimestre, el acumulado y el contador de notify', () => {
    const resumen = resumenPromedios(CURSADAS, MATERIAS);

    expect(resumen.porCuatrimestre).toEqual(resumenCuatrimestres(CURSADAS, MATERIAS));
    expect(resumen.acumulado).toEqual(resumenAcumulado(CURSADAS, MATERIAS));
    expect(resumen.acumuladoFinal).toEqual(
      resumenAcumulado(CURSADAS, MATERIAS, { incluirEnCurso: false }),
    );
    expect(resumen.creditosRestantes).toBe(
      MATERIAS.reduce((total, materia) => total + materia.creditos, 0) - 39,
    );
    expect(resumen.notificaciones).toEqual(resumenNotify(resumen.porCuatrimestre));
  });

  it('cuenta el notify de un cuatrimestre flojo', () => {
    const cursadas = [aprobada('TI-101', 85, '2026-1')];

    const resumen = resumenPromedios(cursadas, MATERIAS);

    expect(resumen.porCuatrimestre[0].notify).toBe(true);
    expect(resumen.notificaciones).toEqual({ cantidad: 1, maximo: MAXIMO_NOTIFY, perdida: false });
  });
});

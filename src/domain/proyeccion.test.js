import { describe, expect, it } from 'vitest';
import pensum from '../data/pensum.json';
import {
  asistente,
  calcularImportancia,
  calcularRutaCritica,
  CARGAS,
  clasificarDisponibilidad,
  correqsCumplidos,
  cuatrimestresParaGraduarse,
  datosMapa,
  prereqsCumplidos,
  progreso,
  proyeccionGraduacion,
  puntajePrioridad,
  rutaCritica,
} from './proyeccion.js';

const { materias } = pensum;

// Expediente de ejemplo: dos cuatrimestres aprobados (datos reales de Marcos)
const cursadasEjemplo = [
  { codigo: 'TI-101', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
  { codigo: 'TDS-001', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-1' },
  { codigo: 'HIS-101', estado: 'aprobada', notaFinal: 95, cuatrimestreCursado: '2026-1' },
  { codigo: 'ESP-101', estado: 'aprobada', notaFinal: 95, cuatrimestreCursado: '2026-1' },
  { codigo: 'MAT-001', estado: 'aprobada', notaFinal: 92, cuatrimestreCursado: '2026-1' },
  { codigo: 'OAI-001', estado: 'aprobada', notaFinal: 100, cuatrimestreCursado: '2026-1' },
  { codigo: 'CBG-110', estado: 'aprobada', notaFinal: 97, cuatrimestreCursado: '2026-1' },
  { codigo: 'ING-001', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
  { codigo: 'CBG-010', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
  // C2
  { codigo: 'HIS-102', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-2' },
  { codigo: 'MAT-101', estado: 'aprobada', notaFinal: 95, cuatrimestreCursado: '2026-2' },
  { codigo: 'TI-115', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-2' },
  { codigo: 'ING-002', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-2' },
  { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 100, cuatrimestreCursado: '2026-2' },
  { codigo: 'CBG-115', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-2' },
  { codigo: 'TDS-101', estado: 'aprobada', notaFinal: 98, cuatrimestreCursado: '2026-2' },
];

describe('prereqsCumplidos', () => {
  it('devuelve true si no hay prerrequisitos', () => {
    const materia = materias.find((m) => m.codigo === 'TI-101');
    expect(prereqsCumplidos(materia, new Set())).toBe(true);
  });

  it('devuelve false si falta un prerrequisito', () => {
    const materia = materias.find((m) => m.codigo === 'TDS-002');
    expect(prereqsCumplidos(materia, new Set(['TI-101']))).toBe(false);
  });

  it('devuelve true si todos los prereqs están aprobados', () => {
    const materia = materias.find((m) => m.codigo === 'TDS-002');
    expect(prereqsCumplidos(materia, new Set(['TI-101', 'TDS-001']))).toBe(true);
  });
});

describe('clasificarDisponibilidad', () => {
  it('con el expediente vacío todas las materias del C1 están disponibles', () => {
    const result = clasificarDisponibilidad([], materias);
    const c1 = result.filter((r) => r.materia.cuatrimestre === 1);
    expect(c1.every((r) => r.disponible)).toBe(true);
  });

  it('con C1 y C2 aprobados, las materias de C3 están disponibles y las de C4 bloqueadas', () => {
    const result = clasificarDisponibilidad(cursadasEjemplo, materias);
    const porCodigo = new Map(result.map((r) => [r.materia.codigo, r]));

    // TDS-003 (C3) requiere TDS-002 y TDS-101, ambos aprobados → disponible
    expect(porCodigo.get('TDS-003')?.disponible).toBe(true);

    // TDS-005 (C4) requiere TDS-003 y TDS-004, que no están aprobados → bloqueada
    expect(porCodigo.get('TDS-005')?.disponible).toBe(false);
    expect(porCodigo.get('TDS-005')?.faltanPrereqs.length).toBeGreaterThan(0);
  });

  it('no incluye materias aprobadas', () => {
    const result = clasificarDisponibilidad(cursadasEjemplo, materias);
    const codigos = new Set(result.map((r) => r.materia.codigo));
    expect(codigos.has('TI-101')).toBe(false);
    expect(codigos.has('TDS-001')).toBe(false);
  });
});

describe('calcularImportancia', () => {
  it('las materias del C1 tienen más dependientes que las del C7', () => {
    const importancias = calcularImportancia(materias);
    // TDS-001 es base de muchas materias
    expect(importancias.get('TDS-001')).toBeGreaterThan(10);
    // TDS-601 (Proyecto Final) no tiene nada después → 0 dependientes
    expect(importancias.get('TDS-601')).toBe(0);
  });

  it('TDS-002 tiene más dependientes que MAT-102 (Cálculo Integral)', () => {
    const importancias = calcularImportancia(materias);
    expect(importancias.get('TDS-002')).toBeGreaterThan(importancias.get('MAT-102'));
  });
});

describe('calcularRutaCritica', () => {
  it('materias del C7 tienen profundidad 1 (son el final)', () => {
    const aprobadosSet = new Set();
    const profundidades = calcularRutaCritica(materias, aprobadosSet);
    // TDS-601 no tiene dependientes → profundidad 1
    expect(profundidades.get('TDS-601')).toBe(1);
  });

  it('materias aprobadas tienen profundidad 0', () => {
    const aprobadosSet = new Set(cursadasEjemplo.map((c) => c.codigo));
    const profundidades = calcularRutaCritica(materias, aprobadosSet);
    expect(profundidades.get('TDS-001')).toBe(0);
  });
});

describe('rutaCritica', () => {
  it('devuelve materias pendientes ordenadas por profundidad descendente', () => {
    const ruta = rutaCritica(cursadasEjemplo, materias);
    expect(ruta.length).toBeGreaterThan(0);
    // La primera tiene mayor o igual profundidad que la segunda
    if (ruta.length >= 2) {
      expect(ruta[0].profundidad).toBeGreaterThanOrEqual(ruta[1].profundidad);
    }
    // No incluye aprobadas
    const codigosAprobados = new Set(cursadasEjemplo.map((c) => c.codigo));
    for (const { materia } of ruta) {
      expect(codigosAprobados.has(materia.codigo)).toBe(false);
    }
  });
});

describe('cuatrimestresParaGraduarse', () => {
  it('devuelve 0 si no quedan créditos', () => {
    expect(cuatrimestresParaGraduarse(0, 19)).toBe(0);
  });

  it('redondea hacia arriba', () => {
    // 100 créditos a 19 por cuatrimestre = 5.26 → 6
    expect(cuatrimestresParaGraduarse(100, 19)).toBe(6);
  });

  it('devuelve Infinity si la carga es 0', () => {
    expect(cuatrimestresParaGraduarse(50, 0)).toBe(Infinity);
  });
});

describe('proyeccionGraduacion', () => {
  it('con C1+C2 aprobados calcula créditos pendientes correctos', () => {
    const result = proyeccionGraduacion(cursadasEjemplo, materias);
    // Total: 150. C1: 24 (con los 0 créditos no suman). C2: 23.
    // Aprobados con créditos > 0: TI-101(4)+TDS-001(4)+HIS-101(3)+ESP-101(4)+MAT-001(5)+OAI-001(1)+CBG-110(3) = 24
    // C2: HIS-102(3)+MAT-101(5)+TI-115(4)+TDS-002(4)+CBG-115(3)+TDS-101(4) = 23
    // Total aprobados: 24+23 = 47, ING y CBG-010 son 0 cr
    expect(result.creditosAprobados).toBe(47);
    expect(result.creditosPendientes).toBe(103);
  });

  it('calcula ritmo real a partir de los cuatrimestres cursados', () => {
    const result = proyeccionGraduacion(cursadasEjemplo, materias);
    // 47 créditos entre 2 cuatrimestres → 23.5
    expect(result.ritmoReal).toBeCloseTo(23.5, 1);
  });

  it('las proyecciones baja, media y alta existen y tienen cuatrimestres positivos', () => {
    const result = proyeccionGraduacion(cursadasEjemplo, materias);
    for (const nombre of ['baja', 'media', 'alta']) {
      expect(result.proyecciones[nombre].cuatrimestres).toBeGreaterThan(0);
    }
  });

  it('con expediente vacío los créditos pendientes son los totales del pensum', () => {
    const result = proyeccionGraduacion([], materias);
    expect(result.creditosPendientes).toBe(150);
    expect(result.ritmoReal).toBeNull();
  });
});

describe('asistente de selección', () => {
  it('devuelve solo materias disponibles en el planA y planB', () => {
    const { planA, planB, disponibles } = asistente(cursadasEjemplo, materias);
    expect(disponibles.length).toBeGreaterThan(0);
    // Todas son disponibles: prereqs cumplidos
    const aprobadosSet = new Set(cursadasEjemplo.map((c) => c.codigo));
    for (const { materia } of disponibles) {
      expect(materia.prerrequisitos.every((p) => aprobadosSet.has(p))).toBe(true);
    }
    // Plan A + Plan B = disponibles
    expect(planA.length + planB.length).toBe(disponibles.length);
  });

  it('plan A no supera la carga máxima', () => {
    const cargaMaxima = CARGAS.media;
    const { planA } = asistente(cursadasEjemplo, materias, { cargaMaxima });
    const totalCreditos = planA.reduce((s, i) => s + i.materia.creditos, 0);
    expect(totalCreditos).toBeLessThanOrEqual(cargaMaxima);
  });

  it('con carga 0 el Plan A está vacío', () => {
    const { planA } = asistente(cursadasEjemplo, materias, { cargaMaxima: 0 });
    expect(planA).toHaveLength(0);
  });
});

describe('datosMapa', () => {
  it('devuelve un nodo por materia', () => {
    const { nodos } = datosMapa([], materias);
    expect(nodos.length).toBe(materias.length);
  });

  it('las aristas corresponden a prerrequisitos válidos', () => {
    const { aristas } = datosMapa([], materias);
    const codigos = new Set(materias.map((m) => m.codigo));
    for (const { desde, hasta } of aristas) {
      expect(codigos.has(desde)).toBe(true);
      expect(codigos.has(hasta)).toBe(true);
    }
  });

  it('estado correcto según el expediente', () => {
    const { nodos } = datosMapa(cursadasEjemplo, materias);
    const porCodigo = new Map(nodos.map((n) => [n.codigo, n]));
    expect(porCodigo.get('TI-101').estado).toBe('aprobada');
    expect(porCodigo.get('TDS-003').estado).toBe('disponible'); // prereqs cumplidos
    expect(porCodigo.get('TDS-601').estado).toBe('pendiente'); // bloqueada
  });
});

describe('puntajePrioridad', () => {
  it('da más puntaje a más importancia, profundidad y créditos', () => {
    const base = { importancia: 5, profundidad: 3, creditos: 4, dificultad: null };
    const mejor = { importancia: 6, profundidad: 3, creditos: 4, dificultad: null };
    expect(puntajePrioridad(mejor)).toBeGreaterThan(puntajePrioridad(base));
  });

  it('en modo seguridad prioriza las fáciles y en avance las difíciles', () => {
    const facil = { importancia: 5, profundidad: 3, creditos: 4, dificultad: 1 };
    const dificil = { importancia: 5, profundidad: 3, creditos: 4, dificultad: 5 };
    expect(puntajePrioridad(facil, { modo: 'seguridad' })).toBeGreaterThan(
      puntajePrioridad(dificil, { modo: 'seguridad' }),
    );
    expect(puntajePrioridad(dificil, { modo: 'avance' })).toBeGreaterThan(
      puntajePrioridad(facil, { modo: 'avance' }),
    );
  });
});

describe('correquisitos', () => {
  it('correqsCumplidos acepta el correquisito aprobado o en curso', () => {
    const materia = { correquisitos: ['FIS-110'] };
    expect(correqsCumplidos(materia, new Set(['FIS-110']), new Set())).toBe(true);
    expect(correqsCumplidos(materia, new Set(), new Set(['FIS-110']))).toBe(true);
    expect(correqsCumplidos(materia, new Set(), new Set())).toBe(false);
  });

  it('una materia sin correquisitos siempre los tiene cumplidos', () => {
    expect(correqsCumplidos({ correquisitos: [] }, new Set(), new Set())).toBe(true);
  });

  it('clasificarDisponibilidad marca faltanCorreqs cuando no está ni aprobado ni en curso', () => {
    const result = clasificarDisponibilidad([], materias);
    const conCorreq = result.find((r) => r.materia.correquisitos.length > 0);
    expect(conCorreq.faltanCorreqs.length).toBeGreaterThan(0);
    expect(conCorreq.disponible).toBe(false);
  });
});

describe('progreso', () => {
  it('calcula créditos aprobados, en curso y el porcentaje', () => {
    const result = progreso(cursadasEjemplo, materias);
    expect(result.creditos.aprobados).toBe(47);
    expect(result.creditos.total).toBe(150);
    expect(result.creditos.porcentaje).toBe(Math.round((47 / 150) * 100));
  });

  it('cuenta las horas de pasantía con su porcentaje', () => {
    const result = progreso(cursadasEjemplo, materias, {
      horasPasantia: 400,
      horasPasantiaAcumuladas: 100,
    });
    expect(result.pasantia).toEqual({ acumuladas: 100, total: 400, porcentaje: 25 });
  });

  it('nunca pasa del 100% de pasantía', () => {
    const result = progreso(cursadasEjemplo, materias, { horasPasantiaAcumuladas: 500 });
    expect(result.pasantia.porcentaje).toBe(100);
  });

  it('con expediente vacío los créditos aprobados son 0', () => {
    const result = progreso([], materias);
    expect(result.creditos.aprobados).toBe(0);
    expect(result.creditos.porcentaje).toBe(0);
  });
});

describe('plan B de matrícula', () => {
  it('planA y planB juntos cubren todas las disponibles', () => {
    const { planA, planB, disponibles } = asistente(cursadasEjemplo, materias);
    expect(planA.length + planB.length).toBe(disponibles.length);
  });

  it('las materias de 0 créditos no consumen la carga máxima', () => {
    const { planA } = asistente(cursadasEjemplo, materias, { cargaMaxima: 12 });
    const total = planA.reduce((s, i) => s + i.materia.creditos, 0);
    expect(total).toBeLessThanOrEqual(12);
    expect(total).toBeGreaterThan(0);
  });

  it('con dificultades conocidas el modo seguridad cambia el orden', () => {
    const disponibles = asistente(cursadasEjemplo, materias).disponibles;
    const dificultades = new Map(
      disponibles.map((item, i) => [item.materia.codigo, i % 2 === 0 ? 5 : 1]),
    );
    const avance = asistente(cursadasEjemplo, materias, { modo: 'avance', dificultades });
    const seguridad = asistente(cursadasEjemplo, materias, {
      modo: 'seguridad',
      dificultades,
    });
    expect(avance.disponibles.map((i) => i.materia.codigo)).not.toEqual(
      seguridad.disponibles.map((i) => i.materia.codigo),
    );
  });
});

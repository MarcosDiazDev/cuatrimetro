import { describe, it, expect } from 'vitest';
import {
  PLANTILLA_POR_DEFECTO,
  alcanza,
  construirEvaluacion,
  construirPlantilla,
  esPendiente,
  evaluacionesPendientes,
  evaluacionesPorPeriodo,
  formularioEvaluacionInicial,
  necesarioPara,
  notaActual,
  notaDeMateria,
  plantillaCompleta,
  plantillaPorDefecto,
  puntosAsegurados,
  puntosEvaluados,
  puntosPendientes,
  puntosPlantilla,
  puntosRestantes,
  resumenMateria,
  semáforo,
  techo,
  validarEvaluacion,
  validarPlantilla,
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

  it('las pendientes no cuentan como evaluadas, pero sí como puntos pendientes', () => {
    const evaluaciones = [...PARCIAL_20_DE_30, { posibles: 40, obtenidos: null }];
    expect(puntosAsegurados(evaluaciones)).toBe(20);
    expect(puntosEvaluados(evaluaciones)).toBe(30);
    expect(puntosPendientes(evaluaciones)).toBe(40);
    expect(evaluacionesPendientes(evaluaciones)).toHaveLength(1);
    expect(esPendiente(evaluaciones[1])).toBe(true);
    expect(esPendiente(evaluaciones[0])).toBe(false);
  });

  it('un cero es un resultado, no una evaluación pendiente', () => {
    expect(esPendiente({ posibles: 10, obtenidos: 0 })).toBe(false);
    expect(puntosAsegurados([{ posibles: 10, obtenidos: 0 }])).toBe(0);
    expect(puntosEvaluados([{ posibles: 10, obtenidos: 0 }])).toBe(10);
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

describe('notaDeMateria', () => {
  it('usa la nota final cuando la materia ya se cursó', () => {
    expect(notaDeMateria({ notaFinal: 85, evaluaciones: PARCIAL_20_DE_30 })).toBe(85);
  });

  it('sin nota final usa el porcentaje de lo evaluado', () => {
    expect(notaDeMateria({ notaFinal: null, evaluaciones: PARCIAL_20_DE_30 })).toBeCloseTo(
      66.67,
      1,
    );
  });

  it('sin nota ni evaluaciones no hay nota', () => {
    expect(notaDeMateria(null)).toBeNull();
    expect(notaDeMateria({ notaFinal: null, evaluaciones: [] })).toBeNull();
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
    expect(resumen.pendientes).toBe(0);
    expect(resumen.puntosPendientes).toBe(0);
    expect(resumen.objetivos.a).toEqual({ objetivo: 90, necesario: 70, alcanza: true });
    expect(resumen.objetivos.b).toEqual({ objetivo: 80, necesario: 60, alcanza: true });
    expect(resumen.objetivos.c).toEqual({ objetivo: 70, necesario: 50, alcanza: true });
  });

  it('respeta objetivos personalizados', () => {
    const resumen = resumenMateria(null, PARCIAL_20_DE_30, { a: 95 });
    expect(resumen.objetivos.a).toEqual({ objetivo: 95, necesario: null, alcanza: false });
  });
});

describe('evaluacionesPorPeriodo', () => {
  it('deja solo las del periodo pedido', () => {
    const evaluaciones = [
      { id: 'e1', periodo: 1, posibles: 30, obtenidos: 20 },
      { id: 'e2', periodo: 2, posibles: 30, obtenidos: 25 },
      { id: 'e3', periodo: 1, posibles: 10, obtenidos: 10 },
    ];
    expect(evaluacionesPorPeriodo(evaluaciones, 1).map((e) => e.id)).toEqual(['e1', 'e3']);
    expect(evaluacionesPorPeriodo(evaluaciones, 3)).toEqual([]);
  });
});

describe('validarEvaluacion', () => {
  const completa = {
    tipo: 'parcial',
    nombre: 'Parcial 1',
    posibles: 30,
    obtenidos: 20,
    fecha: '2026-09-15',
  };

  it('acepta una evaluación completa', () => {
    expect(validarEvaluacion(completa).valida).toBe(true);
  });

  it('exige tipo y nombre', () => {
    const { errores } = validarEvaluacion(formularioEvaluacionInicial(), {
      permitirPendiente: false,
    });
    expect(errores.tipo).toBeDefined();
    expect(errores.nombre).toBeDefined();
    expect(errores.posibles).toBeDefined();
    expect(errores.obtenidos).toBeDefined();
  });

  it('acepta una evaluación pendiente sin puntos obtenidos', () => {
    expect(validarEvaluacion({ ...completa, obtenidos: '' }).valida).toBe(true);
    expect(validarEvaluacion({ ...completa, obtenidos: null }).valida).toBe(true);
    expect(
      validarEvaluacion({ ...completa, obtenidos: '' }, { permitirPendiente: false }).errores
        .obtenidos,
    ).toBeDefined();
  });

  it('acepta cero como resultado', () => {
    expect(validarEvaluacion({ ...completa, obtenidos: 0 }).valida).toBe(true);
  });

  it('los puntos posibles pasan de 0 y lo obtenido cabe en ellos', () => {
    expect(validarEvaluacion({ ...completa, posibles: 0 }).errores.posibles).toBeDefined();
    expect(validarEvaluacion({ ...completa, obtenidos: 31 }).errores.obtenidos).toBeDefined();
    expect(validarEvaluacion({ ...completa, obtenidos: -1 }).errores.obtenidos).toBeDefined();
  });

  it('la fecha es opcional, pero si va tiene el formato AAAA-MM-DD', () => {
    expect(validarEvaluacion({ ...completa, fecha: '' }).valida).toBe(true);
    expect(validarEvaluacion({ ...completa, fecha: '15/09/2026' }).errores.fecha).toBeDefined();
  });
});

describe('construirEvaluacion', () => {
  it('guarda los puntos como números y la fecha vacía como null', () => {
    const evaluacion = construirEvaluacion(
      1,
      { tipo: 'parcial', nombre: '  Parcial 1  ', posibles: '30', obtenidos: '20', fecha: '' },
      'e1',
    );
    expect(evaluacion).toEqual({
      id: 'e1',
      periodo: 1,
      tipo: 'parcial',
      nombre: 'Parcial 1',
      posibles: 30,
      obtenidos: 20,
      fecha: null,
    });
  });

  it('deja obtenidos en null cuando la evaluación todavía no tiene resultado', () => {
    const evaluacion = construirEvaluacion(
      2,
      { tipo: 'final', nombre: 'Final', posibles: '30', obtenidos: '', fecha: '2026-12-01' },
      'e2',
    );
    expect(evaluacion.obtenidos).toBeNull();
    expect(evaluacion.fecha).toBe('2026-12-01');
  });
});

describe('validarPlantilla', () => {
  it('acepta la plantilla por defecto y cualquiera que sume 100', () => {
    expect(validarPlantilla({ parciales: 30, final: 30, otros: 40 }).valida).toBe(true);
    expect(validarPlantilla({ parciales: 20, final: 30, otros: 50 }).valida).toBe(true);
  });

  it('exige que sume 100 y que ninguna parte sea negativa', () => {
    expect(validarPlantilla({ parciales: 30, final: 30, otros: 30 }).errores.total).toBeDefined();
    expect(
      validarPlantilla({ parciales: -10, final: 30, otros: 40 }).errores.parciales,
    ).toBeDefined();
  });
});

describe('construirPlantilla', () => {
  it('convierte los valores a números', () => {
    expect(construirPlantilla({ parciales: '20', final: '30', otros: '50' })).toEqual({
      parciales: 20,
      final: 30,
      otros: 50,
    });
  });
});

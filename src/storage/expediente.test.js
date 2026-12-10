import { describe, it, expect } from 'vitest';
import { VERSION_ACTUAL, crearExpedienteVacio, migrar, parsear, serializar } from './expediente.js';

describe('crearExpedienteVacio', () => {
  it('trae la versión actual, ninguna materia y los umbrales por defecto', () => {
    const expediente = crearExpedienteVacio();
    expect(expediente.version).toBe(VERSION_ACTUAL);
    expect(expediente.materiasCursadas).toEqual([]);
    expect(expediente.configuracion.umbrales).toEqual({
      aprobar: 70,
      notify: 88,
      gpaBeca: 3.8,
      pisoMateria: 80,
      objetivos: { a: 90, b: 80, c: 70 },
      avisarPiso: true,
    });
  });
});

describe('serializar y parsear', () => {
  it('devuelven lo mismo que entró, incluidas las evaluaciones', () => {
    const original = crearExpedienteVacio();
    original.materiasCursadas.push({
      codigo: 'TDS-002',
      estado: 'aprobada',
      notaFinal: 99,
      plantilla: null,
      evaluaciones: [
        {
          id: 'e1',
          periodo: 1,
          tipo: 'parcial',
          nombre: 'Parcial 1',
          posibles: 30,
          obtenidos: 20,
          fecha: '2026-09-15',
        },
      ],
    });
    expect(parsear(serializar(original))).toEqual(original);
  });

  it('rechaza un texto que no es JSON', () => {
    expect(() => parsear('esto no es json')).toThrow(/JSON válido/);
  });

  it('rechaza un archivo sin versión', () => {
    expect(() => parsear('{"materiasCursadas": [], "configuracion": {}}')).toThrow(/versión/);
  });

  it('rechaza un archivo de una versión más nueva que la app', () => {
    const futuro = JSON.stringify({ ...crearExpedienteVacio(), version: VERSION_ACTUAL + 1 });
    expect(() => parsear(futuro)).toThrow(/más nueva/);
  });

  it('rechaza un expediente con la forma equivocada', () => {
    const roto = { ...crearExpedienteVacio(), materiasCursadas: 'nada' };
    expect(() => serializar(roto)).toThrow(/materiasCursadas/);
    const sinConfiguracion = { ...crearExpedienteVacio(), configuracion: null };
    expect(() => serializar(sinConfiguracion)).toThrow(/configuracion/);
  });

  it('rechaza evaluaciones con forma inválida', () => {
    const conEvaluacion = (evaluacion) => ({
      ...crearExpedienteVacio(),
      materiasCursadas: [{ codigo: 'TDS-002', evaluaciones: [evaluacion] }],
    });
    expect(() => serializar(conEvaluacion({ periodo: 4, posibles: 30, obtenidos: 20 }))).toThrow(
      /periodo/,
    );
    expect(() => serializar(conEvaluacion({ periodo: 1, posibles: 0, obtenidos: 20 }))).toThrow(
      /posibles/,
    );
    expect(() => serializar(conEvaluacion({ periodo: 1, posibles: 30, obtenidos: 31 }))).toThrow(
      /posibles/,
    );
    expect(() => serializar(conEvaluacion({ periodo: 1, posibles: 30, obtenidos: -1 }))).toThrow(
      /obtenidos/,
    );
    expect(() =>
      serializar(conEvaluacion({ periodo: 1, posibles: 30, obtenidos: null })),
    ).not.toThrow();
  });

  it('acepta una plantilla editada por materia', () => {
    const expediente = crearExpedienteVacio();
    expediente.materiasCursadas.push({
      codigo: 'TDS-002',
      plantilla: { parciales: 20, final: 30, otros: 50 },
      evaluaciones: [],
    });
    expect(() => serializar(expediente)).not.toThrow();
  });

  it('rechaza una plantilla con valores negativos', () => {
    const expediente = crearExpedienteVacio();
    expediente.materiasCursadas.push({
      codigo: 'TDS-002',
      plantilla: { parciales: -10, final: 30, otros: 40 },
      evaluaciones: [],
    });
    expect(() => serializar(expediente)).toThrow(/plantilla\.parciales/);
  });

  it('acepta secciones válidas y rechaza bloques de horario inválidos', () => {
    const conSeccion = (seccion) => ({
      ...crearExpedienteVacio(),
      materiasCursadas: [{ codigo: 'TDS-002', secciones: [seccion], seccionElegida: 's1' }],
    });
    const seccion = {
      id: 's1',
      profesor: 'Ada',
      modalidad: 'presencial',
      aula: 'A-101',
      horarios: [{ dia: 1, inicio: '08:00', fin: '09:30' }],
    };

    expect(() => serializar(conSeccion(seccion))).not.toThrow();
    expect(() => serializar(conSeccion({ ...seccion, horarios: [] }))).toThrow(/horarios/);
    expect(() =>
      serializar(conSeccion({ ...seccion, horarios: [{ dia: 8, inicio: '08:00', fin: '09:00' }] })),
    ).toThrow(/dia/);
    expect(() =>
      serializar(conSeccion({ ...seccion, horarios: [{ dia: 1, inicio: '10:00', fin: '09:00' }] })),
    ).toThrow(/posterior/);
    expect(() =>
      serializar({
        ...crearExpedienteVacio(),
        materiasCursadas: [{ codigo: 'TDS-002', secciones: [seccion], seccionElegida: 3 }],
      }),
    ).toThrow(/seccionElegida/);
  });
});

describe('migración de la versión 1 a la actual', () => {
  const expedienteV1 = {
    version: 1,
    materiasCursadas: [
      { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 99, cuatrimestreCursado: '2026-2' },
    ],
    configuracion: {
      umbrales: { aprobar: 70, notify: 88, gpaBeca: 3.8, pisoMateria: 80 },
      tema: 'oscuro',
    },
  };

  it('agrega evaluaciones y plantilla a las cursadas sin perder sus datos', () => {
    const migrado = migrar(expedienteV1);
    expect(migrado.version).toBe(VERSION_ACTUAL);
    expect(migrado.materiasCursadas[0]).toMatchObject({
      codigo: 'TDS-002',
      notaFinal: 99,
      cuatrimestreCursado: '2026-2',
      plantilla: null,
      evaluaciones: [],
      secciones: [],
      seccionElegida: null,
    });
  });

  it('agrega los objetivos y el aviso del piso a los umbrales', () => {
    const migrado = migrar(expedienteV1);
    expect(migrado.configuracion.umbrales).toMatchObject({
      aprobar: 70,
      pisoMateria: 80,
      objetivos: { a: 90, b: 80, c: 70 },
      avisarPiso: true,
    });
    expect(migrado.configuracion.tema).toBe('oscuro');
  });

  it('parsear acepta un archivo de la versión 1 y lo deja en la versión actual', () => {
    const importado = parsear(JSON.stringify(expedienteV1));
    expect(importado.version).toBe(VERSION_ACTUAL);
    expect(importado.materiasCursadas[0].evaluaciones).toEqual([]);
  });
});

describe('migración de la versión 2 a la actual', () => {
  it('agrega secciones vacías sin perder las evaluaciones', () => {
    const expedienteV2 = {
      ...crearExpedienteVacio(),
      version: 2,
      materiasCursadas: [
        {
          codigo: 'TDS-002',
          estado: 'en curso',
          plantilla: null,
          evaluaciones: [{ id: 'e1', periodo: 1, posibles: 30, obtenidos: 20 }],
        },
      ],
    };
    const migrado = migrar(expedienteV2);
    expect(migrado.version).toBe(VERSION_ACTUAL);
    expect(migrado.materiasCursadas[0]).toMatchObject({
      codigo: 'TDS-002',
      secciones: [],
      seccionElegida: null,
      evaluaciones: [{ id: 'e1', periodo: 1, posibles: 30, obtenidos: 20 }],
    });
  });
});

describe('migración de la versión 3 a la 4', () => {
  it('deja las evaluaciones sin resultado como pendientes', () => {
    const expedienteV3 = {
      ...crearExpedienteVacio(),
      version: 3,
      materiasCursadas: [
        {
          codigo: 'TDS-002',
          estado: 'en curso',
          evaluaciones: [
            { id: 'e1', periodo: 1, posibles: 30 },
            { id: 'e2', periodo: 2, posibles: 20, obtenidos: 0 },
          ],
        },
      ],
    };
    const migrado = migrar(expedienteV3);
    expect(migrado.version).toBe(4);
    expect(migrado.materiasCursadas[0].evaluaciones).toEqual([
      { id: 'e1', periodo: 1, posibles: 30, obtenidos: null },
      { id: 'e2', periodo: 2, posibles: 20, obtenidos: 0 },
    ]);
  });
});

describe('migrar', () => {
  const migraciones = {
    1: (datos) => ({ ...datos, version: 2, paso1: true }),
    2: (datos) => ({ ...datos, version: 3, paso2: true }),
  };

  it('aplica las migraciones en orden hasta la versión actual', () => {
    const resultado = migrar({ version: 1 }, migraciones, 3);
    expect(resultado).toEqual({ version: 3, paso1: true, paso2: true });
  });

  it('falla si falta una migración en el camino', () => {
    expect(() => migrar({ version: 1 }, { 1: migraciones[1] }, 3)).toThrow(/desde la versión 2/);
  });

  it('falla si una migración no avanza la versión', () => {
    const atascada = { 1: (datos) => ({ ...datos }) };
    expect(() => migrar({ version: 1 }, atascada, 2)).toThrow(/no avanzó/);
  });
});

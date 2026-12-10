import { describe, it, expect } from 'vitest';
import { ACCIONES, expedienteReducer } from './expedienteReducer.js';
import { crearExpedienteVacio } from '../storage/expediente.js';

/** Un expediente vacío con las materias dadas. */
const conMaterias = (...materias) => ({ ...crearExpedienteVacio(), materiasCursadas: materias });

describe('expedienteReducer', () => {
  it('marca una materia nueva sin tocar el estado anterior', () => {
    const estado = crearExpedienteVacio();
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.MARCAR_MATERIA,
      materia: { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 99 },
    });
    expect(siguiente.materiasCursadas).toEqual([
      { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 99 },
    ]);
    expect(estado.materiasCursadas).toEqual([]);
  });

  it('vuelve a marcar la misma materia y la fusiona', () => {
    const estado = conMaterias({ codigo: 'TDS-002', estado: 'en curso' });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.MARCAR_MATERIA,
      materia: { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 95 },
    });
    expect(siguiente.materiasCursadas).toEqual([
      { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 95 },
    ]);
  });

  it('actualiza una materia existente sin tocar las demás', () => {
    const estado = conMaterias(
      { codigo: 'TDS-002', estado: 'en curso' },
      { codigo: 'MAT-001', estado: 'aprobada', notaFinal: 90 },
    );
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.ACTUALIZAR_MATERIA,
      codigo: 'TDS-002',
      cambios: { estado: 'aprobada', notaFinal: 88 },
    });
    expect(siguiente.materiasCursadas).toEqual([
      { codigo: 'TDS-002', estado: 'aprobada', notaFinal: 88 },
      { codigo: 'MAT-001', estado: 'aprobada', notaFinal: 90 },
    ]);
  });

  it('quita una materia y deja las demás', () => {
    const estado = conMaterias({ codigo: 'TDS-002' }, { codigo: 'MAT-001' });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.QUITAR_MATERIA,
      codigo: 'TDS-002',
    });
    expect(siguiente.materiasCursadas).toEqual([{ codigo: 'MAT-001' }]);
  });

  it('agrega una evaluación a la materia sin tocar las demás', () => {
    const estado = conMaterias(
      { codigo: 'TDS-002', evaluaciones: [] },
      { codigo: 'MAT-001', evaluaciones: [] },
    );
    const evaluacion = { id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 20 };
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.AGREGAR_EVALUACION,
      codigo: 'TDS-002',
      evaluacion,
    });
    expect(siguiente.materiasCursadas[0].evaluaciones).toEqual([evaluacion]);
    expect(siguiente.materiasCursadas[1].evaluaciones).toEqual([]);
    expect(estado.materiasCursadas[0].evaluaciones).toEqual([]);
  });

  it('agrega la primera evaluación aunque la materia todavía no tenga la lista', () => {
    const estado = conMaterias({ codigo: 'TDS-002' });
    const evaluacion = { id: 'e1', periodo: 1, posibles: 30, obtenidos: 20 };
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.AGREGAR_EVALUACION,
      codigo: 'TDS-002',
      evaluacion,
    });
    expect(siguiente.materiasCursadas[0].evaluaciones).toEqual([evaluacion]);
  });

  it('registra el resultado de una evaluación pendiente', () => {
    const estado = conMaterias({
      codigo: 'TDS-002',
      evaluaciones: [
        { id: 'e1', periodo: 1, posibles: 30, obtenidos: null },
        { id: 'e2', periodo: 2, posibles: 20, obtenidos: 10 },
      ],
    });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.REGISTRAR_EVALUACION,
      codigo: 'TDS-002',
      evaluacionId: 'e1',
      obtenidos: 0,
    });
    expect(siguiente.materiasCursadas[0].evaluaciones).toEqual([
      { id: 'e1', periodo: 1, posibles: 30, obtenidos: 0 },
      { id: 'e2', periodo: 2, posibles: 20, obtenidos: 10 },
    ]);
    expect(estado.materiasCursadas[0].evaluaciones[0].obtenidos).toBeNull();
  });

  it('rechaza resultados inválidos o de una evaluación que no existe', () => {
    const estado = conMaterias({
      codigo: 'TDS-002',
      evaluaciones: [{ id: 'e1', periodo: 1, posibles: 30, obtenidos: null }],
    });
    expect(() =>
      expedienteReducer(estado, {
        tipo: ACCIONES.REGISTRAR_EVALUACION,
        codigo: 'TDS-002',
        evaluacionId: 'e1',
        obtenidos: 31,
      }),
    ).toThrow(/pasar de los posibles/);
    expect(() =>
      expedienteReducer(estado, {
        tipo: ACCIONES.REGISTRAR_EVALUACION,
        codigo: 'TDS-002',
        evaluacionId: 'e2',
        obtenidos: 10,
      }),
    ).toThrow(/no tiene la evaluación/);
  });

  it('quita una evaluación por su identificador', () => {
    const estado = conMaterias({
      codigo: 'TDS-002',
      evaluaciones: [
        { id: 'e1', periodo: 1, posibles: 30, obtenidos: 20 },
        { id: 'e2', periodo: 2, posibles: 30, obtenidos: 25 },
      ],
    });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.QUITAR_EVALUACION,
      codigo: 'TDS-002',
      evaluacionId: 'e1',
    });
    expect(siguiente.materiasCursadas[0].evaluaciones).toEqual([
      { id: 'e2', periodo: 2, posibles: 30, obtenidos: 25 },
    ]);
  });

  it('agrega secciones, elige una y actualiza sus datos', () => {
    const estado = conMaterias({ codigo: 'TDS-002' });
    const seccion = {
      id: 's1',
      profesor: 'Ada',
      modalidad: 'presencial',
      aula: 'A-101',
      horarios: [{ dia: 1, inicio: '08:00', fin: '09:00' }],
    };
    const agregada = expedienteReducer(estado, {
      tipo: ACCIONES.AGREGAR_SECCION,
      codigo: 'TDS-002',
      seccion,
    });
    expect(agregada.materiasCursadas[0].secciones).toEqual([seccion]);
    expect(agregada.materiasCursadas[0].seccionElegida).toBe('s1');

    const segunda = expedienteReducer(agregada, {
      tipo: ACCIONES.AGREGAR_SECCION,
      codigo: 'TDS-002',
      seccion: { ...seccion, id: 's2', aula: 'B-202' },
    });
    expect(segunda.materiasCursadas[0].seccionElegida).toBe('s1');

    const elegida = expedienteReducer(segunda, {
      tipo: ACCIONES.ELEGIR_SECCION,
      codigo: 'TDS-002',
      seccionId: 's2',
    });
    expect(elegida.materiasCursadas[0].seccionElegida).toBe('s2');

    const actualizada = expedienteReducer(elegida, {
      tipo: ACCIONES.ACTUALIZAR_SECCION,
      codigo: 'TDS-002',
      seccionId: 's2',
      cambios: { aula: 'C-303', id: 'otro' },
    });
    expect(actualizada.materiasCursadas[0].secciones[1]).toMatchObject({ id: 's2', aula: 'C-303' });
  });

  it('quita una sección y limpia la elección si era la elegida', () => {
    const estado = conMaterias({
      codigo: 'TDS-002',
      secciones: [{ id: 's1', horarios: [] }],
      seccionElegida: 's1',
    });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.QUITAR_SECCION,
      codigo: 'TDS-002',
      seccionId: 's1',
    });
    expect(siguiente.materiasCursadas[0]).toMatchObject({ secciones: [], seccionElegida: null });
  });

  it('rechaza elegir una sección que no existe', () => {
    const estado = conMaterias({ codigo: 'TDS-002', secciones: [] });
    expect(() =>
      expedienteReducer(estado, {
        tipo: ACCIONES.ELEGIR_SECCION,
        codigo: 'TDS-002',
        seccionId: 's1',
      }),
    ).toThrow(/no tiene la sección/);
  });

  it('actualiza la plantilla de una materia', () => {
    const estado = conMaterias({ codigo: 'TDS-002', plantilla: null });
    const siguiente = expedienteReducer(estado, {
      tipo: ACCIONES.ACTUALIZAR_PLANTILLA,
      codigo: 'TDS-002',
      plantilla: { parciales: 20, final: 30, otros: 50 },
    });
    expect(siguiente.materiasCursadas[0].plantilla).toEqual({
      parciales: 20,
      final: 30,
      otros: 50,
    });
    expect(estado.materiasCursadas[0].plantilla).toBeNull();
  });

  it('exige un código en las acciones de materias', () => {
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.MARCAR_MATERIA, materia: {} }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.QUITAR_MATERIA }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.AGREGAR_EVALUACION }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.QUITAR_EVALUACION }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.ACTUALIZAR_PLANTILLA }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.AGREGAR_SECCION, seccion: {} }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), {
        tipo: ACCIONES.QUITAR_SECCION,
        codigo: 'TDS-002',
      }),
    ).toThrow(/identificador/);
  });

  it('actualiza solo los umbrales indicados', () => {
    const siguiente = expedienteReducer(crearExpedienteVacio(), {
      tipo: ACCIONES.ACTUALIZAR_UMBRALES,
      umbrales: { notify: 85 },
    });
    expect(siguiente.configuracion.umbrales).toEqual({
      aprobar: 70,
      notify: 85,
      gpaBeca: 3.8,
      pisoMateria: 80,
      objetivos: { a: 90, b: 80, c: 70 },
      avisarPiso: true,
    });
  });

  it('actualiza las horas de pasantía acumuladas', () => {
    const siguiente = expedienteReducer(crearExpedienteVacio(), {
      tipo: ACCIONES.ACTUALIZAR_PASANTIA,
      horas: 120,
    });
    expect(siguiente.configuracion.pasantiaHorasAcumuladas).toBe(120);
  });

  it('rechaza horas de pasantía negativas o que no son números', () => {
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), {
        tipo: ACCIONES.ACTUALIZAR_PASANTIA,
        horas: -1,
      }),
    ).toThrow(/pasantía/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), {
        tipo: ACCIONES.ACTUALIZAR_PASANTIA,
        horas: '120',
      }),
    ).toThrow(/pasantía/);
  });

  it('cambia el tema', () => {
    const siguiente = expedienteReducer(crearExpedienteVacio(), {
      tipo: ACCIONES.ACTUALIZAR_TEMA,
      tema: 'claro',
    });
    expect(siguiente.configuracion.tema).toBe('claro');
  });

  it('reemplaza el expediente entero', () => {
    const nuevo = conMaterias({ codigo: 'TDS-601', estado: 'aprobada' });
    const siguiente = expedienteReducer(crearExpedienteVacio(), {
      tipo: ACCIONES.REEMPLAZAR_EXPEDIENTE,
      expediente: nuevo,
    });
    expect(siguiente).toBe(nuevo);
  });

  it('reinicia a un expediente vacío', () => {
    const estado = conMaterias({ codigo: 'TDS-002' });
    expect(expedienteReducer(estado, { tipo: ACCIONES.REINICIAR })).toEqual(crearExpedienteVacio());
  });

  it('ignora una acción desconocida', () => {
    const estado = crearExpedienteVacio();
    expect(expedienteReducer(estado, { tipo: 'LO_QUE_SEA' })).toBe(estado);
  });
});

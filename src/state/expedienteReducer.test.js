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

  it('exige un código en las acciones de materias', () => {
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.MARCAR_MATERIA, materia: {} }),
    ).toThrow(/código/);
    expect(() =>
      expedienteReducer(crearExpedienteVacio(), { tipo: ACCIONES.QUITAR_MATERIA }),
    ).toThrow(/código/);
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

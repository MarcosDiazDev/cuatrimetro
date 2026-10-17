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
    });
  });
});

describe('serializar y parsear', () => {
  it('devuelven lo mismo que entró', () => {
    const original = crearExpedienteVacio();
    original.materiasCursadas.push({ codigo: 'TDS-002', estado: 'aprobada', notaFinal: 99 });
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

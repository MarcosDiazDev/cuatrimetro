import { describe, it, expect } from 'vitest';
import { CLAVE, CLAVE_RESPALDO, cargar, guardar } from './almacen.js';
import { crearExpedienteVacio } from './expediente.js';

/** Un almacén en memoria con la misma interfaz que localStorage. */
function crearAlmacenFalso(inicial = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => {
      datos.set(clave, String(valor));
    },
  };
}

describe('cargar', () => {
  it('devuelve un expediente vacío si no hay nada guardado', () => {
    const { datos, error } = cargar(crearAlmacenFalso());
    expect(datos).toEqual(crearExpedienteVacio());
    expect(error).toBeNull();
  });

  it('guarda una copia y avisa si los datos están dañados', () => {
    const almacen = crearAlmacenFalso({ [CLAVE]: '{datos rotos' });
    const { datos, error } = cargar(almacen);
    expect(datos).toEqual(crearExpedienteVacio());
    expect(error).toMatch(/JSON válido/);
    expect(almacen.getItem(CLAVE_RESPALDO)).toBe('{datos rotos');
  });

  it('no lanza si el almacenamiento falla al leer', () => {
    const almacen = {
      getItem: () => {
        throw new Error('bloqueado');
      },
    };
    const { datos, error } = cargar(almacen);
    expect(datos).toEqual(crearExpedienteVacio());
    expect(error).toMatch(/almacenamiento/);
  });
});

describe('guardar', () => {
  it('lo guardado se recupera igual con cargar', () => {
    const almacen = crearAlmacenFalso();
    const expediente = crearExpedienteVacio();
    expediente.materiasCursadas.push({ codigo: 'TI-115', estado: 'aprobada', notaFinal: 96 });
    guardar(expediente, almacen);
    expect(cargar(almacen)).toEqual({ datos: expediente, error: null });
  });

  it('rechaza datos inválidos sin pisar lo que ya había', () => {
    const almacen = crearAlmacenFalso();
    guardar(crearExpedienteVacio(), almacen);
    const antes = almacen.getItem(CLAVE);
    expect(() => guardar({ version: 1 }, almacen)).toThrow();
    expect(almacen.getItem(CLAVE)).toBe(antes);
  });
});

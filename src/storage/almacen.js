import { crearExpedienteVacio, parsear, serializar } from './expediente.js';

export const CLAVE = 'cuatrimetro:expediente';
export const CLAVE_RESPALDO = 'cuatrimetro:expediente:respaldo-corrupto';

/**
 * Lee el expediente guardado. Nunca lanza: si no hay nada devuelve uno vacío,
 * y si los datos están dañados guarda una copia de respaldo antes de devolver
 * uno vacío, para no perderlos.
 * @param {Pick<Storage, 'getItem' | 'setItem'>} [almacen]
 * @returns {{ datos: object, error: string | null }}
 */
export function cargar(almacen = globalThis.localStorage) {
  let crudo;
  try {
    crudo = almacen.getItem(CLAVE);
  } catch {
    return {
      datos: crearExpedienteVacio(),
      error: 'No se pudo leer el almacenamiento del navegador',
    };
  }
  if (crudo === null) {
    return { datos: crearExpedienteVacio(), error: null };
  }
  try {
    return { datos: parsear(crudo), error: null };
  } catch (error) {
    try {
      almacen.setItem(CLAVE_RESPALDO, crudo);
    } catch {
      // Sin espacio para el respaldo: seguimos igual.
    }
    return { datos: crearExpedienteVacio(), error: error.message };
  }
}

/**
 * Guarda el expediente. Valida antes de escribir, así que unos datos
 * inválidos nunca pisan los que ya había.
 * @param {object} datos
 * @param {Pick<Storage, 'setItem'>} [almacen]
 */
export function guardar(datos, almacen = globalThis.localStorage) {
  almacen.setItem(CLAVE, serializar(datos));
}

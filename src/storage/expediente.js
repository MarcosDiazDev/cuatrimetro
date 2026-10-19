export const VERSION_ACTUAL = 1;

/**
 * Migraciones de formato: la clave es la versión de origen y la función
 * devuelve los datos en la versión siguiente. Hoy no hay ninguna porque
 * estamos en la versión 1.
 */
export const MIGRACIONES = {};

/** Expediente vacío con la configuración por defecto. */
export function crearExpedienteVacio() {
  return {
    version: VERSION_ACTUAL,
    materiasCursadas: [],
    configuracion: {
      umbrales: { aprobar: 70, notify: 88, gpaBeca: 3.8, pisoMateria: 80 },
      tema: 'oscuro',
    },
  };
}

/**
 * Lleva unos datos guardados con una versión anterior al formato actual.
 * @param {object} datos
 * @param {Record<number, (datos: object) => object>} [migraciones]
 * @param {number} [versionActual]
 */
export function migrar(datos, migraciones = MIGRACIONES, versionActual = VERSION_ACTUAL) {
  if (!Number.isInteger(datos?.version)) {
    throw new Error('El archivo no tiene versión');
  }
  if (datos.version > versionActual) {
    throw new Error(
      `El archivo es de una versión más nueva (${datos.version}) que la de la app (${versionActual})`,
    );
  }
  let actual = datos;
  while (actual.version < versionActual) {
    const paso = migraciones[actual.version];
    if (!paso) {
      throw new Error(`No hay migración desde la versión ${actual.version}`);
    }
    const siguiente = paso(actual);
    if (!Number.isInteger(siguiente?.version) || siguiente.version <= actual.version) {
      throw new Error(`La migración desde la versión ${actual.version} no avanzó la versión`);
    }
    actual = siguiente;
  }
  return actual;
}

/** Comprueba la forma mínima del expediente; devuelve los mismos datos o lanza un error. */
export function validar(datos) {
  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('El expediente debe ser un objeto');
  }
  if (!Array.isArray(datos.materiasCursadas)) {
    throw new Error('materiasCursadas debe ser una lista');
  }
  if (
    datos.configuracion === null ||
    typeof datos.configuracion !== 'object' ||
    Array.isArray(datos.configuracion)
  ) {
    throw new Error('configuracion debe ser un objeto');
  }
  return datos;
}

/** Convierte el expediente en texto JSON, listo para guardar o exportar. */
export function serializar(datos) {
  return JSON.stringify(validar(datos), null, 2);
}

/** Convierte texto JSON en un expediente válido y en la versión actual. */
export function parsear(texto) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un JSON válido');
  }
  return validar(migrar(datos));
}

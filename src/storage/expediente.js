export const VERSION_ACTUAL = 2;

/**
 * Migraciones de formato: la clave es la versión de origen y la función
 * devuelve los datos en la versión siguiente. La versión 2 agrega las
 * evaluaciones y la plantilla de puntuación a cada cursada, y los objetivos
 * y el aviso del piso a la configuración.
 */
export const MIGRACIONES = {
  1: (datos) => ({
    ...datos,
    version: 2,
    materiasCursadas: (datos.materiasCursadas ?? []).map((materia) => ({
      ...materia,
      plantilla: null,
      evaluaciones: [],
    })),
    configuracion: {
      ...datos.configuracion,
      umbrales: {
        ...datos.configuracion?.umbrales,
        objetivos: { a: 90, b: 80, c: 70 },
        avisarPiso: true,
      },
    },
  }),
};

/** Expediente vacío con la configuración por defecto. */
export function crearExpedienteVacio() {
  return {
    version: VERSION_ACTUAL,
    materiasCursadas: [],
    configuracion: {
      umbrales: {
        aprobar: 70,
        notify: 88,
        gpaBeca: 3.8,
        pisoMateria: 80,
        objetivos: { a: 90, b: 80, c: 70 },
        avisarPiso: true,
      },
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

/** Comprueba la forma mínima de una evaluación; lanza un error claro si está mal. */
function validarEvaluacion(evaluacion, indice) {
  const donde = `evaluaciones[${indice}]`;
  if (evaluacion === null || typeof evaluacion !== 'object' || Array.isArray(evaluacion)) {
    throw new Error(`${donde} debe ser un objeto`);
  }
  if (!Number.isInteger(evaluacion.periodo) || evaluacion.periodo < 1 || evaluacion.periodo > 3) {
    throw new Error(`${donde}.periodo debe ser 1, 2 o 3`);
  }
  const { posibles, obtenidos } = evaluacion;
  if (typeof posibles !== 'number' || Number.isNaN(posibles) || posibles <= 0) {
    throw new Error(`${donde}.posibles debe ser un número mayor que 0`);
  }
  if (typeof obtenidos !== 'number' || Number.isNaN(obtenidos) || obtenidos < 0) {
    throw new Error(`${donde}.obtenidos debe ser un número de 0 en adelante`);
  }
  if (obtenidos > posibles) {
    throw new Error(`${donde}.obtenidos no puede pasar de posibles`);
  }
}

/** Comprueba la forma mínima de una plantilla de puntuación, si la cursada trae una. */
function validarPlantilla(plantilla) {
  if (plantilla === null || plantilla === undefined) return;
  if (typeof plantilla !== 'object' || Array.isArray(plantilla)) {
    throw new Error('plantilla debe ser un objeto o null');
  }
  for (const campo of ['parciales', 'final', 'otros']) {
    const valor = plantilla[campo];
    if (valor !== undefined && (typeof valor !== 'number' || Number.isNaN(valor) || valor < 0)) {
      throw new Error(`plantilla.${campo} debe ser un número de 0 en adelante`);
    }
  }
}

/** Comprueba la forma mínima del expediente; devuelve los mismos datos o lanza un error. */
export function validar(datos) {
  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('El expediente debe ser un objeto');
  }
  if (!Array.isArray(datos.materiasCursadas)) {
    throw new Error('materiasCursadas debe ser una lista');
  }
  datos.materiasCursadas.forEach((materia, indice) => {
    validarPlantilla(materia?.plantilla);
    if (materia?.evaluaciones === undefined) return;
    if (!Array.isArray(materia.evaluaciones)) {
      throw new Error(`materiasCursadas[${indice}].evaluaciones debe ser una lista`);
    }
    materia.evaluaciones.forEach((evaluacion, i) => validarEvaluacion(evaluacion, i));
  });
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

export const VERSION_ACTUAL = 4;

/**
 * Migraciones de formato: la clave es la versión de origen y la función
 * devuelve los datos en la versión siguiente. La versión 2 agrega las
 * evaluaciones y la plantilla de puntuación a cada cursada, y los objetivos
 * y el aviso del piso a la configuración. La versión 3 agrega las secciones
 * de horario y la sección elegida a cada cursada. La versión 4 permite
 * evaluaciones pendientes con `obtenidos: null`.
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
  2: (datos) => ({
    ...datos,
    version: 3,
    materiasCursadas: (datos.materiasCursadas ?? []).map((materia) => ({
      ...materia,
      secciones: Array.isArray(materia.secciones) ? materia.secciones : [],
      seccionElegida: materia.seccionElegida ?? null,
    })),
  }),
  3: (datos) => ({
    ...datos,
    version: 4,
    materiasCursadas: (datos.materiasCursadas ?? []).map((materia) => ({
      ...materia,
      evaluaciones: (materia.evaluaciones ?? []).map((evaluacion) => ({
        ...evaluacion,
        obtenidos: evaluacion.obtenidos ?? null,
      })),
    })),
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
  if (obtenidos === null) return;
  if (typeof obtenidos !== 'number' || Number.isNaN(obtenidos) || obtenidos < 0) {
    throw new Error(`${donde}.obtenidos debe ser un número de 0 en adelante o null`);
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

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Comprueba un bloque de horario: día de 1 a 7 y horas válidas con inicio antes que fin. */
function validarBloqueHorario(bloque, donde) {
  if (bloque === null || typeof bloque !== 'object' || Array.isArray(bloque)) {
    throw new Error(`${donde} debe ser un objeto`);
  }
  if (!Number.isInteger(bloque.dia) || bloque.dia < 1 || bloque.dia > 7) {
    throw new Error(`${donde}.dia debe ser un número del 1 al 7`);
  }
  if (!PATRON_HORA.test(bloque.inicio ?? '')) {
    throw new Error(`${donde}.inicio debe tener la forma HH:MM`);
  }
  if (!PATRON_HORA.test(bloque.fin ?? '')) {
    throw new Error(`${donde}.fin debe tener la forma HH:MM`);
  }
  if (bloque.inicio >= bloque.fin) {
    throw new Error(`${donde}.fin debe ser posterior a inicio`);
  }
}

/** Comprueba la forma mínima de una sección de horario. */
function validarSeccion(seccion, indice) {
  const donde = `secciones[${indice}]`;
  if (seccion === null || typeof seccion !== 'object' || Array.isArray(seccion)) {
    throw new Error(`${donde} debe ser un objeto`);
  }
  if (typeof seccion.id !== 'string' || seccion.id === '') {
    throw new Error(`${donde}.id debe ser un texto no vacío`);
  }
  for (const campo of ['profesor', 'modalidad', 'aula']) {
    if (seccion[campo] !== undefined && typeof seccion[campo] !== 'string') {
      throw new Error(`${donde}.${campo} debe ser un texto`);
    }
  }
  if (!Array.isArray(seccion.horarios) || seccion.horarios.length === 0) {
    throw new Error(`${donde}.horarios debe ser una lista con al menos un bloque`);
  }
  seccion.horarios.forEach((bloque, i) => validarBloqueHorario(bloque, `${donde}.horarios[${i}]`));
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
    if (materia?.secciones !== undefined) {
      if (!Array.isArray(materia.secciones)) {
        throw new Error(`materiasCursadas[${indice}].secciones debe ser una lista`);
      }
      materia.secciones.forEach((seccion, i) => validarSeccion(seccion, i));
    }
    if (
      materia?.seccionElegida !== undefined &&
      materia.seccionElegida !== null &&
      typeof materia.seccionElegida !== 'string'
    ) {
      throw new Error(`materiasCursadas[${indice}].seccionElegida debe ser un texto o null`);
    }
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

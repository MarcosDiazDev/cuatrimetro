/**
 * Cálculos de notas por periodo: cuántos puntos ya están asegurados, cuánto
 * queda por jugar, hasta dónde se puede llegar (techo) y cuánto hace falta
 * para cada objetivo. Funciones puras, sin React.
 *
 * La plantilla de puntuación reparte los 100 puntos de la materia en
 * parciales, final y otros (asignaciones, prácticas, proyectos). Por defecto
 * es 30/30/40 y se puede editar por materia.
 */

/** Plantilla de puntuación por defecto: 100 puntos repartidos 30/30/40. */
export const PLANTILLA_POR_DEFECTO = Object.freeze({
  parciales: 30,
  final: 30,
  otros: 40,
});

/** Niveles del semáforo, de mejor a peor; `sin-datos` es antes de la primera nota. */
export const NIVELES_SEMAFORO = Object.freeze(['sin-datos', 'verde', 'amarillo', 'rojo']);

/** Cómo se muestra cada nivel del semáforo. */
export const ETIQUETAS_SEMAFORO = Object.freeze({
  'sin-datos': 'Sin notas',
  verde: 'Sobre el piso',
  amarillo: 'Bajo el piso',
  rojo: 'Reprobando',
});

/** Tipos de evaluación que se pueden registrar, con su etiqueta. */
export const TIPOS_EVALUACION = Object.freeze([
  { valor: 'parcial', etiqueta: 'Parcial' },
  { valor: 'final', etiqueta: 'Final' },
  { valor: 'proyecto', etiqueta: 'Proyecto' },
  { valor: 'asignación', etiqueta: 'Asignación' },
  { valor: 'práctica', etiqueta: 'Práctica' },
]);

/** Periodos del cuatrimestre (1 a 3). */
export const PERIODOS = Object.freeze([1, 2, 3]);

/** Convierte lo que escribe el usuario en número; vacío es null y lo inválido es NaN. */
function leerNumero(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string' && valor.trim() === '') return null;
  return Number(valor);
}

/** Evaluaciones registradas en un periodo concreto. */
export function evaluacionesPorPeriodo(evaluaciones = [], periodo) {
  return evaluaciones.filter((evaluacion) => evaluacion.periodo === periodo);
}

/** Formulario de evaluación vacío. */
export function formularioEvaluacionInicial() {
  return { tipo: '', nombre: '', posibles: '', obtenidos: '', fecha: '' };
}

/**
 * Revisa el formulario de una evaluación. Los puntos obtenidos pueden quedar
 * vacíos para registrar una evaluación pendiente; un cero sí es un resultado.
 * @param {{ tipo?: string, nombre?: string, posibles?: number | string | null, obtenidos?: number | string | null, fecha?: string }} formulario
 * @param {{ permitirPendiente?: boolean }} [opciones]
 * @returns {{ valida: boolean, errores: Record<string, string> }}
 */
export function validarEvaluacion(formulario, { permitirPendiente = true } = {}) {
  const errores = {};

  if (!TIPOS_EVALUACION.some((tipo) => tipo.valor === formulario.tipo)) {
    errores.tipo = 'Elige el tipo de evaluación';
  }
  if (String(formulario.nombre ?? '').trim() === '') {
    errores.nombre = 'Escribe el nombre de la evaluación';
  }

  const posibles = leerNumero(formulario.posibles);
  if (posibles === null) {
    errores.posibles = 'Escribe los puntos posibles';
  } else if (Number.isNaN(posibles) || posibles <= 0) {
    errores.posibles = 'Los puntos posibles deben ser mayores que 0';
  }

  const obtenidos = leerNumero(formulario.obtenidos);
  if (obtenidos === null) {
    if (!permitirPendiente) errores.obtenidos = 'Escribe los puntos obtenidos';
  } else if (Number.isNaN(obtenidos) || obtenidos < 0) {
    errores.obtenidos = 'Los puntos obtenidos no pueden ser negativos';
  } else if (!Number.isNaN(posibles) && obtenidos > posibles) {
    errores.obtenidos = 'Los puntos obtenidos no pueden pasar de los posibles';
  }

  if (formulario.fecha && !/^\d{4}-\d{2}-\d{2}$/.test(formulario.fecha)) {
    errores.fecha = 'La fecha debe tener la forma AAAA-MM-DD';
  }

  return { valida: Object.keys(errores).length === 0, errores };
}

/** Convierte el formulario, ya validado, en una evaluación guardable. */
export function construirEvaluacion(periodo, formulario, id) {
  const obtenidos = leerNumero(formulario.obtenidos);
  return {
    id,
    periodo,
    tipo: formulario.tipo,
    nombre: formulario.nombre.trim(),
    posibles: Number(formulario.posibles),
    obtenidos: obtenidos === null ? null : obtenidos,
    fecha: formulario.fecha === '' ? null : formulario.fecha,
  };
}

/** Si una evaluación todavía no tiene resultado. */
export function esPendiente(evaluacion) {
  return typeof evaluacion?.obtenidos !== 'number';
}

/** Evaluaciones que todavía no tienen resultado. */
export function evaluacionesPendientes(evaluaciones = []) {
  return evaluaciones.filter(esPendiente);
}

/**
 * Revisa una plantilla editada: cada parte no puede ser negativa y el total
 * tiene que sumar los 100 puntos de la materia.
 * @param {{ parciales?: number | string, final?: number | string, otros?: number | string }} formulario
 * @returns {{ valida: boolean, errores: Record<string, string> }}
 */
export function validarPlantilla(formulario) {
  const errores = {};
  let total = 0;
  let suma = true;

  for (const campo of ['parciales', 'final', 'otros']) {
    const valor = leerNumero(formulario[campo]);
    if (valor === null || Number.isNaN(valor) || valor < 0) {
      errores[campo] = 'Escribe un número de 0 en adelante';
      suma = false;
    } else {
      total += valor;
    }
  }

  if (suma && total !== 100) {
    errores.total = 'La plantilla debe sumar 100 puntos';
  }

  return { valida: Object.keys(errores).length === 0, errores };
}

/** Convierte una plantilla validada en números guardables. */
export function construirPlantilla(formulario) {
  return {
    parciales: Number(formulario.parciales),
    final: Number(formulario.final),
    otros: Number(formulario.otros),
  };
}

/** Copia de la plantilla por defecto, para no compartir el objeto congelado. */
export function plantillaPorDefecto() {
  return { ...PLANTILLA_POR_DEFECTO };
}

/**
 * Completa una plantilla con los valores por defecto que le falten.
 * Un valor nulo o ausente usa el de la plantilla por defecto.
 * @param {{ parciales?: number, final?: number, otros?: number } | null} [plantilla]
 */
export function plantillaCompleta(plantilla) {
  return { ...PLANTILLA_POR_DEFECTO, ...(plantilla ?? {}) };
}

/** Puntos totales de una plantilla (100 con la de por defecto). */
export function puntosPlantilla(plantilla) {
  const { parciales, final, otros } = plantillaCompleta(plantilla);
  return parciales + final + otros;
}

/** Suma de los puntos ya obtenidos; las evaluaciones pendientes no cuentan. */
export function puntosAsegurados(evaluaciones = []) {
  return evaluaciones.reduce(
    (total, evaluacion) =>
      typeof evaluacion.obtenidos === 'number' ? total + evaluacion.obtenidos : total,
    0,
  );
}

/** Suma de los puntos posibles ya evaluados; las pendientes no cuentan. */
export function puntosEvaluados(evaluaciones = []) {
  return evaluaciones.reduce(
    (total, evaluacion) =>
      typeof evaluacion.obtenidos === 'number' ? total + evaluacion.posibles : total,
    0,
  );
}

/** Suma de los puntos posibles que todavía están pendientes. */
export function puntosPendientes(evaluaciones = []) {
  return evaluacionesPendientes(evaluaciones).reduce(
    (total, evaluacion) => total + evaluacion.posibles,
    0,
  );
}

/**
 * Puntos que todavía se pueden ganar: el total de la plantilla menos lo que
 * ya se evaluó. Nunca baja de 0.
 * @param {object | null} plantilla
 * @param {Array<object>} [evaluaciones]
 */
export function puntosRestantes(plantilla, evaluaciones = []) {
  return Math.max(0, puntosPlantilla(plantilla) - puntosEvaluados(evaluaciones));
}

/** Hasta dónde se puede llegar: los puntos asegurados más los que quedan. */
export function techo(asegurados, restantes) {
  return asegurados + restantes;
}

/**
 * Puntos que hacen falta de los que quedan para alcanzar un objetivo.
 * Devuelve 0 si ya está asegurado y null si el techo no llega al objetivo.
 */
export function necesarioPara(asegurados, restantes, objetivo) {
  const falta = objetivo - asegurados;
  if (falta <= 0) return 0;
  return falta <= restantes ? falta : null;
}

/** Si con el techo actual todavía se puede llegar al objetivo. */
export function alcanza(asegurados, restantes, objetivo) {
  return techo(asegurados, restantes) >= objetivo;
}

/**
 * Nota actual según lo evaluado: porcentaje obtenido de los puntos ya jugados.
 * Es null mientras no se haya evaluado nada.
 */
export function notaActual(asegurados, evaluados) {
  if (evaluados <= 0) return null;
  return (asegurados / evaluados) * 100;
}

/**
 * Nota que manda para el semáforo: la nota final si la materia ya se cursó; si
 * no, el porcentaje obtenido de lo evaluado hasta ahora. Sin datos, null.
 */
export function notaDeMateria(cursada) {
  if (!cursada) return null;
  if (cursada.notaFinal !== null && cursada.notaFinal !== undefined) {
    return cursada.notaFinal;
  }
  const evaluaciones = cursada.evaluaciones ?? [];
  return notaActual(puntosAsegurados(evaluaciones), puntosEvaluados(evaluaciones));
}

/**
 * Nivel del semáforo de una nota frente al piso personal y al umbral de
 * aprobación: verde en el piso o más, amarillo si ya se aprueba, rojo si no.
 * Sin nota todavía devuelve `sin-datos`.
 * @param {number | null} nota
 * @param {{ piso?: number, aprobar?: number }} [opciones]
 * @returns {'sin-datos' | 'verde' | 'amarillo' | 'rojo'}
 */
export function semáforo(nota, { piso = 80, aprobar = 70 } = {}) {
  if (nota === null || nota === undefined || Number.isNaN(nota)) return 'sin-datos';
  if (nota >= piso) return 'verde';
  if (nota >= aprobar) return 'amarillo';
  return 'rojo';
}

/**
 * Resumen completo de una materia a partir de su plantilla y sus evaluaciones.
 * @param {object | null} plantilla
 * @param {Array<object>} [evaluaciones]
 * @param {{ a?: number, b?: number, c?: number }} [objetivos]
 */
export function resumenMateria(plantilla, evaluaciones = [], objetivos = { a: 90, b: 80, c: 70 }) {
  const asegurados = puntosAsegurados(evaluaciones);
  const evaluados = puntosEvaluados(evaluaciones);
  const restantes = puntosRestantes(plantilla, evaluaciones);
  const nota = notaActual(asegurados, evaluados);
  const pendientes = evaluacionesPendientes(evaluaciones);
  const porObjetivo = Object.fromEntries(
    Object.entries(objetivos).map(([clave, objetivo]) => [
      clave,
      {
        objetivo,
        necesario: necesarioPara(asegurados, restantes, objetivo),
        alcanza: alcanza(asegurados, restantes, objetivo),
      },
    ]),
  );
  return {
    asegurados,
    evaluados,
    restantes,
    techo: techo(asegurados, restantes),
    nota,
    pendientes: pendientes.length,
    puntosPendientes: puntosPendientes(evaluaciones),
    objetivos: porObjetivo,
  };
}

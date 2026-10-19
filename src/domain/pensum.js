/**
 * Funciones puras para leer el pensum: agrupar por cuatrimestre, indexar por
 * código y saber el estado de cada materia a partir del expediente. No saben
 * de React ni de almacenamiento, así que se pueden probar solas.
 */

/** Estados con los que una materia puede aparecer en el pensum. */
export const ESTADOS = {
  PENDIENTE: 'pendiente',
  CURSADA: 'cursada',
  APROBADA: 'aprobada',
  EN_CURSO: 'en curso',
  REPROBADA: 'reprobada',
  RETIRADA: 'retirada',
};

/** Cómo se etiqueta cada estado del expediente (y el slug que usa el CSS). */
const ETIQUETA_POR_ESTADO = {
  [ESTADOS.APROBADA]: { tipo: 'aprobada', etiqueta: 'Aprobada' },
  [ESTADOS.EN_CURSO]: { tipo: 'en-curso', etiqueta: 'En curso' },
  [ESTADOS.REPROBADA]: { tipo: 'reprobada', etiqueta: 'Reprobada' },
  [ESTADOS.RETIRADA]: { tipo: 'retirada', etiqueta: 'Retirada' },
};

const PENDIENTE = { tipo: 'pendiente', etiqueta: 'Pendiente' };
const CURSADA = { tipo: 'cursada', etiqueta: 'Cursada' };

/** Índice código → materia, para buscar sin recorrer la lista entera. */
export function indicePorCodigo(materias) {
  return new Map(materias.map((materia) => [materia.codigo, materia]));
}

/**
 * Agrupa las materias por cuatrimestre, en orden, con el total de créditos de
 * cada período.
 * @returns {Array<{ cuatrimestre: number, materias: object[], creditos: number }>}
 */
export function pensumPorCuatrimestre(materias) {
  const grupos = new Map();
  for (const materia of materias) {
    if (!grupos.has(materia.cuatrimestre)) {
      grupos.set(materia.cuatrimestre, {
        cuatrimestre: materia.cuatrimestre,
        materias: [],
        creditos: 0,
      });
    }
    const grupo = grupos.get(materia.cuatrimestre);
    grupo.materias.push(materia);
    grupo.creditos += materia.creditos;
  }
  return [...grupos.values()].sort((a, b) => a.cuatrimestre - b.cuatrimestre);
}

/**
 * Estado con el que se muestra una materia cursada. Sin cursada es pendiente;
 * si la cursada no trae estado, queda como simplemente cursada.
 * @returns {{ tipo: string, etiqueta: string }}
 */
export function estadoDeCursada(cursada) {
  if (!cursada) return PENDIENTE;
  if (!cursada.estado) return CURSADA;
  return ETIQUETA_POR_ESTADO[cursada.estado] ?? CURSADA;
}

/** Estado de una materia del pensum según el expediente. */
export function estadoDeMateria(codigo, materiasCursadas) {
  return estadoDeCursada(materiasCursadas.find((materia) => materia.codigo === codigo));
}

/**
 * Cuenta créditos aprobados y en curso frente al total del pensum.
 * @returns {{ aprobados: number, enCurso: number, total: number, porcentaje: number }}
 */
export function resumenCreditos(materiasCursadas, materias) {
  const indice = indicePorCodigo(materias);
  let aprobados = 0;
  let enCurso = 0;
  for (const cursada of materiasCursadas) {
    const creditos = indice.get(cursada.codigo)?.creditos ?? 0;
    if (cursada.estado === ESTADOS.APROBADA) aprobados += creditos;
    else if (cursada.estado === ESTADOS.EN_CURSO) enCurso += creditos;
  }
  const total = materias.reduce((suma, materia) => suma + materia.creditos, 0);
  const porcentaje = total === 0 ? 0 : Math.round((aprobados / total) * 100);
  return { aprobados, enCurso, total, porcentaje };
}

/**
 * Resumen del avance dentro de un cuatrimestre concreto.
 * @param {number} cuatrimestre
 * @param {object[]} materiasDelGrupo
 * @param {object[]} materiasCursadas
 * @returns {{ aprobados: number, enCurso: number, total: number }}
 */
export function resumenCuatrimestre(cuatrimestre, materiasDelGrupo, materiasCursadas) {
  const cursadas = new Map(materiasCursadas.map((m) => [m.codigo, m]));
  let aprobados = 0;
  let enCurso = 0;
  for (const materia of materiasDelGrupo) {
    const cursada = cursadas.get(materia.codigo);
    if (cursada?.estado === ESTADOS.APROBADA) aprobados += materia.creditos;
    else if (cursada?.estado === ESTADOS.EN_CURSO) enCurso += materia.creditos;
  }
  const total = materiasDelGrupo.reduce((suma, m) => suma + m.creditos, 0);
  return { cuatrimestre, aprobados, enCurso, total };
}

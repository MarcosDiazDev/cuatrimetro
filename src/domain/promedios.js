/**
 * Promedios y GPA a partir de las materias calificadas del expediente.
 * Funciones puras, sin React: reciben las cursadas y el pensum, y devuelven
 * los números. El promedio va en base 100 y el GPA en base 4.0; ambos se
 * ponderan por créditos y las materias de 0 créditos no pesan.
 */
import { estadoLlevaNota } from './cursada.js';
import { escalaLetra } from './escala.js';
import { indicePorCodigo } from './pensum.js';

/** Promedio por debajo del cual un cuatrimestre genera un notify. */
export const UMBRAL_NOTIFY = 88;

/** Cantidad de notify con la que se pierde la beca. */
export const MAXIMO_NOTIFY = 3;

/** Suma créditos y el valor ponderado de cada materia calificada. */
function acumular(materias, valorDe) {
  let creditos = 0;
  let suma = 0;
  for (const materia of materias) {
    creditos += materia.creditos;
    suma += valorDe(materia) * materia.creditos;
  }
  return { creditos, suma };
}

/**
 * Materias que cuentan para los promedios: aprobadas y reprobadas con nota
 * final, cruzadas con su pensum para saber los créditos. Las de 0 créditos se
 * descartan porque no pesan.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @returns {Array<{ codigo: string, cuatrimestre: string, creditos: number, nota: number }>}
 */
export function materiasCalificadas(cursadas = [], materias = []) {
  const indice = indicePorCodigo(materias);
  return cursadas
    .filter((cursada) => estadoLlevaNota(cursada.estado) && typeof cursada.notaFinal === 'number')
    .map((cursada) => ({
      codigo: cursada.codigo,
      cuatrimestre: cursada.cuatrimestreCursado,
      creditos: indice.get(cursada.codigo)?.creditos ?? 0,
      nota: cursada.notaFinal,
    }))
    .filter((materia) => materia.creditos > 0);
}

/**
 * Promedio en base 100, ponderado por créditos. Sin materias calificadas
 * devuelve null.
 * @param {Array<{ nota: number, creditos: number }>} calificadas
 */
export function promedioBase100(calificadas = []) {
  const { creditos, suma } = acumular(calificadas, (materia) => materia.nota);
  return creditos === 0 ? null : suma / creditos;
}

/**
 * GPA en base 4.0, ponderado por créditos: los puntos de la letra de cada
 * materia por sus créditos. Sin materias calificadas devuelve null.
 * @param {Array<{ nota: number, creditos: number }>} calificadas
 */
export function gpa(calificadas = []) {
  const { creditos, suma } = acumular(calificadas, (materia) => escalaLetra(materia.nota).puntos);
  return creditos === 0 ? null : suma / creditos;
}

/**
 * Puntos de GPA acumulados: la suma de los puntos de la letra de cada materia
 * por sus créditos. Es la materia prima del GPA y del guardián de la beca.
 * @param {Array<{ nota: number, creditos: number }>} calificadas
 */
export function puntosGpa(calificadas = []) {
  return acumular(calificadas, (materia) => escalaLetra(materia.nota).puntos).suma;
}

/**
 * Suma de las notas ponderadas por créditos. Base del promedio en base 100 y
 * de los simuladores.
 * @param {Array<{ nota: number, creditos: number }>} calificadas
 */
export function sumaNotas(calificadas = []) {
  return acumular(calificadas, (materia) => materia.nota).suma;
}

/**
 * Agrupa las materias calificadas por el cuatrimestre en que se cursaron,
 * en orden cronológico.
 * @param {Array<{ cuatrimestre: string, creditos: number, nota: number }>} calificadas
 * @returns {Array<{ cuatrimestre: string, materias: object[] }>}
 */
export function agruparPorCuatrimestre(calificadas = []) {
  const grupos = new Map();
  for (const materia of calificadas) {
    const cuatrimestre = materia.cuatrimestre ?? 'sin-cuatrimestre';
    if (!grupos.has(cuatrimestre)) grupos.set(cuatrimestre, { cuatrimestre, materias: [] });
    grupos.get(cuatrimestre).materias.push(materia);
  }
  return [...grupos.values()].sort((a, b) => a.cuatrimestre.localeCompare(b.cuatrimestre));
}

/**
 * Si un promedio de cuatrimestre genera notify. Sin promedio no hay notify.
 * @param {number | null} promedio
 * @param {number} [umbral]
 */
export function esNotify(promedio, umbral = UMBRAL_NOTIFY) {
  return promedio !== null && promedio !== undefined && promedio < umbral;
}

/**
 * Promedio y GPA de cada cuatrimestre cursado, con su indicador de notify.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @param {{ umbralNotify?: number }} [opciones]
 * @returns {Array<{ cuatrimestre: string, creditos: number, promedio: number | null, gpa: number | null, notify: boolean }>}
 */
export function resumenCuatrimestres(
  cursadas = [],
  materias = [],
  { umbralNotify = UMBRAL_NOTIFY } = {},
) {
  return agruparPorCuatrimestre(materiasCalificadas(cursadas, materias)).map(
    ({ cuatrimestre, materias: delCuatrimestre }) => {
      const promedio = promedioBase100(delCuatrimestre);
      return {
        cuatrimestre,
        creditos: delCuatrimestre.reduce((total, materia) => total + materia.creditos, 0),
        promedio,
        gpa: gpa(delCuatrimestre),
        notify: esNotify(promedio, umbralNotify),
      };
    },
  );
}

/**
 * Cuenta los cuatrimestres que generaron notify.
 * @param {Array<{ notify: boolean }>} resumenes
 */
export function contarNotify(resumenes = []) {
  return resumenes.filter((resumen) => resumen.notify).length;
}

/**
 * Contador de notify frente al máximo: cuántos van y si ya se perdió la beca.
 * @param {Array<{ notify: boolean }>} resumenes
 * @param {{ maximo?: number }} [opciones]
 * @returns {{ cantidad: number, maximo: number, perdida: boolean }}
 */
export function resumenNotify(resumenes = [], { maximo = MAXIMO_NOTIFY } = {}) {
  const cantidad = contarNotify(resumenes);
  return { cantidad, maximo, perdida: cantidad >= maximo };
}

/**
 * Promedio y GPA acumulados de toda la carrera.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @returns {{ creditos: number, puntos: number, sumaNotas: number, promedio: number | null, gpa: number | null }}
 */
export function resumenAcumulado(cursadas = [], materias = []) {
  const calificadas = materiasCalificadas(cursadas, materias);
  return {
    creditos: calificadas.reduce((total, materia) => total + materia.creditos, 0),
    puntos: puntosGpa(calificadas),
    sumaNotas: sumaNotas(calificadas),
    promedio: promedioBase100(calificadas),
    gpa: gpa(calificadas),
  };
}

/**
 * Todo junto: el resumen por cuatrimestre, el acumulado y el contador de notify.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @param {{ umbralNotify?: number, maximo?: number }} [opciones]
 */
export function resumenPromedios(cursadas = [], materias = [], opciones = {}) {
  const porCuatrimestre = resumenCuatrimestres(cursadas, materias, opciones);
  return {
    porCuatrimestre,
    acumulado: resumenAcumulado(cursadas, materias),
    notificaciones: resumenNotify(porCuatrimestre, opciones),
  };
}

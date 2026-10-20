/**
 * Promedios y GPA a partir de las materias calificadas del expediente.
 * Funciones puras, sin React: reciben las cursadas y el pensum, y devuelven
 * los números. El promedio va en base 100 y el GPA en base 4.0; ambos se
 * ponderan por créditos y las materias de 0 créditos no pesan.
 */
import { estadoLlevaNota } from './cursada.js';
import { escalaLetra } from './escala.js';
import { indicePorCodigo } from './pensum.js';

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
 * Promedio y GPA de cada cuatrimestre cursado.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @returns {Array<{ cuatrimestre: string, creditos: number, promedio: number | null, gpa: number | null }>}
 */
export function resumenCuatrimestres(cursadas = [], materias = []) {
  return agruparPorCuatrimestre(materiasCalificadas(cursadas, materias)).map(
    ({ cuatrimestre, materias: delCuatrimestre }) => ({
      cuatrimestre,
      creditos: delCuatrimestre.reduce((total, materia) => total + materia.creditos, 0),
      promedio: promedioBase100(delCuatrimestre),
      gpa: gpa(delCuatrimestre),
    }),
  );
}

/**
 * Promedio y GPA acumulados de toda la carrera.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 * @returns {{ creditos: number, promedio: number | null, gpa: number | null }}
 */
export function resumenAcumulado(cursadas = [], materias = []) {
  const calificadas = materiasCalificadas(cursadas, materias);
  return {
    creditos: calificadas.reduce((total, materia) => total + materia.creditos, 0),
    promedio: promedioBase100(calificadas),
    gpa: gpa(calificadas),
  };
}

/**
 * Todo junto: el resumen por cuatrimestre y el acumulado.
 * @param {object[]} cursadas
 * @param {object[]} materias pensum
 */
export function resumenPromedios(cursadas = [], materias = []) {
  return {
    porCuatrimestre: resumenCuatrimestres(cursadas, materias),
    acumulado: resumenAcumulado(cursadas, materias),
  };
}

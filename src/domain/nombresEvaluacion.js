import { TIPOS_EVALUACION } from './notas.js';

/** Tipos que normalmente se dan una sola vez por materia. */
const TIPOS_UNICOS = ['final', 'proyecto'];

/**
 * Nombre sugerido para una evaluación nueva: la etiqueta del tipo y, si ya hay
 * otras del mismo tipo, el número que sigue («Parcial 2»). Si el tipo no es
 * válido devuelve texto vacío.
 * @param {string} tipo
 * @param {Array<{ tipo: string }>} [evaluaciones]
 */
export function sugerirNombre(tipo, evaluaciones = []) {
  const encontrado = TIPOS_EVALUACION.find((candidato) => candidato.valor === tipo);
  if (!encontrado) return '';
  const existentes = evaluaciones.filter((evaluacion) => evaluacion.tipo === tipo).length;
  if (TIPOS_UNICOS.includes(tipo) && existentes === 0) return encontrado.etiqueta;
  return `${encontrado.etiqueta} ${existentes + 1}`;
}

/**
 * Modo examen: cuánto hay que sacar en una evaluación para llegar a un
 * objetivo. Parte de lo ya asegurado y de lo que queda por jugar, y supone que
 * se mantiene el mismo porcentaje en todo lo que queda. Funciones puras.
 */
import { necesarioPara } from './notas.js';

/**
 * Para un objetivo, qué parte de lo que queda hay que ganar.
 * - `asegurado`: el objetivo ya está en el bolsillo.
 * - `imposible`: ni con todo lo que queda se llega.
 * - `alcanzable`: `porcentaje` es la fracción (0 a 1) de lo que queda.
 * @param {number} asegurados puntos ya obtenidos
 * @param {number} restantes puntos que todavía se pueden ganar
 * @param {number} objetivo nota que se busca (sobre 100)
 */
export function ritmoNecesario(asegurados, restantes, objetivo) {
  const necesario = necesarioPara(asegurados, restantes, objetivo);
  if (necesario === null) return { estado: 'imposible', necesario: null, porcentaje: null };
  if (necesario === 0) return { estado: 'asegurado', necesario: 0, porcentaje: 0 };
  return { estado: 'alcanzable', necesario, porcentaje: necesario / restantes };
}

/**
 * Cuántos puntos hay que sacar en un examen para ir «en ritmo» hacia un objetivo.
 * Si el examen no vale nada o vale más de lo que queda, el estado es `invalido`.
 * @param {{ asegurados: number, restantes: number }} resumen
 * @param {number} puntosExamen lo que vale el examen
 * @param {number} objetivo nota que se busca
 * @returns {{ estado: 'asegurado' | 'alcanzable' | 'imposible' | 'invalido', porcentaje: number | null, puntosExamen: number, puntosEnExamen: number | null }}
 */
export function modoExamen({ asegurados, restantes }, puntosExamen, objetivo) {
  if (!Number.isFinite(puntosExamen) || puntosExamen <= 0 || puntosExamen > restantes) {
    return { estado: 'invalido', porcentaje: null, puntosExamen, puntosEnExamen: null };
  }
  const ritmo = ritmoNecesario(asegurados, restantes, objetivo);
  return {
    estado: ritmo.estado,
    porcentaje: ritmo.porcentaje,
    puntosExamen,
    puntosEnExamen: ritmo.porcentaje === null ? null : ritmo.porcentaje * puntosExamen,
  };
}

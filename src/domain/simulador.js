/**
 * Simuladores de notas: qué pasaría con el GPA y el promedio si entran notas
 * hipotéticas («¿y si?») y cuánto hace falta del resto para un objetivo.
 * Funciones puras, sin React; no tienen pantalla propia.
 *
 * Trabajan sobre el acumulado que devuelve `resumenAcumulado`: sus créditos,
 * sus puntos de GPA y la suma de notas ponderadas. Así se pueden proyectar
 * materias futuras sin recalcular el expediente entero.
 */
import { PUNTOS_MAXIMOS } from './beca.js';
import { escalaLetra } from './escala.js';

/** Nota representativa de cada letra, para simular rápido. */
export const NOTA_POR_LETRA = Object.freeze({ A: 95, B: 85, C: 75, F: 50 });

/** Una materia futura: sus créditos y la nota que se supone. */
export function materiaFutura(creditos, nota) {
  return { creditos, nota };
}

/**
 * Aplica una lista de materias hipotéticas al acumulado y devuelve el nuevo
 * estado (créditos, puntos, promedio y GPA).
 * @param {{ creditos?: number, puntos?: number, sumaNotas?: number }} acumulado
 * @param {Array<{ creditos: number, nota: number }>} hipotesis
 * @returns {{ creditos: number, puntos: number, sumaNotas: number, promedio: number | null, gpa: number | null }}
 */
export function simular(acumulado = {}, hipotesis = []) {
  const { creditos = 0, puntos = 0, sumaNotas = 0 } = acumulado;

  let creditosNuevos = 0;
  let puntosNuevos = 0;
  let notasNuevas = 0;
  for (const materia of hipotesis) {
    creditosNuevos += materia.creditos;
    puntosNuevos += escalaLetra(materia.nota).puntos * materia.creditos;
    notasNuevas += materia.nota * materia.creditos;
  }

  const totalCreditos = creditos + creditosNuevos;
  const totalPuntos = puntos + puntosNuevos;
  const totalNotas = sumaNotas + notasNuevas;

  return {
    creditos: totalCreditos,
    puntos: totalPuntos,
    sumaNotas: totalNotas,
    promedio: totalCreditos === 0 ? null : totalNotas / totalCreditos,
    gpa: totalCreditos === 0 ? null : totalPuntos / totalCreditos,
  };
}

/**
 * Simula varias materias futuras con la misma letra.
 * @param {object} acumulado
 * @param {number} creditos
 * @param {'A' | 'B' | 'C' | 'F'} letra
 */
export function simularLetra(acumulado, creditos, letra) {
  const nota = NOTA_POR_LETRA[letra];
  return simular(acumulado, [materiaFutura(creditos, nota ?? NOTA_POR_LETRA.A)]);
}

/**
 * Modo examen: puntos de GPA por crédito que hacen falta en los créditos que
 * quedan para alcanzar un GPA objetivo. Devuelve 0 si ya se alcanza, null sin
 * créditos futuros o si ni con la nota máxima se llega.
 * @param {{ creditos?: number, puntos?: number }} acumulado
 * @param {number} creditosFuturos
 * @param {number} objetivo
 * @param {{ puntosNuevaMateria?: number }} [opciones]
 */
export function promedioNecesario(
  acumulado = {},
  creditosFuturos = 0,
  objetivo,
  { puntosNuevaMateria = PUNTOS_MAXIMOS } = {},
) {
  const { creditos = 0, puntos = 0 } = acumulado;
  if (creditosFuturos <= 0) return null;

  const faltan = objetivo * (creditos + creditosFuturos) - puntos;
  if (faltan <= 0) return 0;

  const porCredito = faltan / creditosFuturos;
  return porCredito > puntosNuevaMateria ? null : porCredito;
}

/**
 * Todo el simulador junto: cómo queda el estado y cuánto hace falta del resto.
 * @param {object} acumulado
 * @param {Array<{ creditos: number, nota: number }>} [hipotesis]
 * @param {{ objetivo?: number, creditosFuturos?: number }} [opciones]
 */
export function simulador(acumulado = {}, hipotesis = [], opciones = {}) {
  const resultado = simular(acumulado, hipotesis);
  const creditosFuturos =
    opciones.creditosFuturos ?? hipotesis.reduce((total, materia) => total + materia.creditos, 0);
  return {
    resultado,
    necesario:
      opciones.objetivo === undefined
        ? null
        : promedioNecesario(acumulado, creditosFuturos, opciones.objetivo),
  };
}

/**
 * Guardián de la beca: cuánto margen tiene el GPA acumulado frente al mínimo
 * y cuánto hace falta para volver a él. Funciones puras, sin React.
 *
 * La beca se mantiene con un GPA acumulado igual o mayor al umbral (3.8 por
 * defecto). El cálculo inverso responde a «cuántos créditos en A necesito»:
 * con `puntos` acumulados, `creditos` acumulados y un umbral, el número de
 * créditos en A que falta es (umbral × créditos − puntos) ÷ (4 − umbral).
 */
export const GPA_BECA = 3.8;

/** Puntos de GPA que aporta una materia con la nota más alta. */
export const PUNTOS_MAXIMOS = 4;

/**
 * Margen del GPA frente al umbral: positivo si está por encima, negativo si
 * está por debajo. Sin GPA devuelve null.
 * @param {number | null} gpa
 * @param {number} [umbral]
 */
export function margenBeca(gpa, umbral = GPA_BECA) {
  if (gpa === null || gpa === undefined) return null;
  return gpa - umbral;
}

/** Si el GPA alcanza el umbral de la beca. */
export function alcanzaBeca(gpa, umbral = GPA_BECA) {
  return gpa !== null && gpa !== undefined && gpa >= umbral;
}

/**
 * Puntos de GPA que faltan para llegar al umbral, con los créditos actuales.
 * Nunca es negativo.
 * @param {{ puntos?: number, creditos?: number }} resumen
 * @param {number} [umbral]
 */
export function puntosFaltantes(resumen = {}, umbral = GPA_BECA) {
  const { puntos = 0, creditos = 0 } = resumen;
  return Math.max(0, umbral * creditos - puntos);
}

/**
 * Créditos con la nota más alta (A) que hacen falta para alcanzar el umbral.
 * Devuelve 0 si ya se alcanza, null sin datos o si la nota no puede subir el
 * promedio por encima del umbral.
 * @param {{ puntos?: number, creditos?: number }} resumen
 * @param {{ umbral?: number, puntosNuevaMateria?: number }} [opciones]
 */
export function creditosParaBeca(
  resumen = {},
  { umbral = GPA_BECA, puntosNuevaMateria = PUNTOS_MAXIMOS } = {},
) {
  const { puntos = 0, creditos = 0 } = resumen;
  if (creditos === 0) return null;

  const faltan = umbral * creditos - puntos;
  if (faltan <= 0) return 0;
  if (puntosNuevaMateria <= umbral) return null;

  return faltan / (puntosNuevaMateria - umbral);
}

/**
 * Todo el guardián junto: el margen, si alcanza y lo que falta.
 * @param {{ puntos?: number, creditos?: number, gpa?: number | null }} resumen
 * @param {{ umbral?: number, puntosNuevaMateria?: number }} [opciones]
 */
export function guardianBeca(resumen = {}, opciones = {}) {
  const { umbral = GPA_BECA } = opciones;
  const gpa = resumen.gpa ?? null;
  return {
    gpa,
    umbral,
    margen: margenBeca(gpa, umbral),
    alcanza: alcanzaBeca(gpa, umbral),
    puntosFaltantes: puntosFaltantes(resumen, umbral),
    creditosEnA: creditosParaBeca(resumen, opciones),
  };
}

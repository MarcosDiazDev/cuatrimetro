/**
 * Convierte una nota (0 a 100) en su letra y sus puntos de GPA.
 * Escala deducida, con los bordes por confirmar:
 * A 90-100, B 80-89, C 70-79, menos de 70 reprobada.
 * Pendiente: confirmar la letra y los puntos exactos por debajo de 70.
 * @param {number} nota
 * @returns {{ letra: string, puntos: number, aprobada: boolean }}
 */
export function escalaLetra(nota) {
  if (typeof nota !== 'number' || Number.isNaN(nota) || nota < 0 || nota > 100) {
    throw new RangeError('La nota debe ser un número entre 0 y 100');
  }
  if (nota >= 90) return { letra: 'A', puntos: 4, aprobada: true };
  if (nota >= 80) return { letra: 'B', puntos: 3, aprobada: true };
  if (nota >= 70) return { letra: 'C', puntos: 2, aprobada: true };
  return { letra: 'F', puntos: 0, aprobada: false };
}

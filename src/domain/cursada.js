/**
 * Reglas para registrar una materia cursada: qué datos lleva, cuáles son
 * válidos y cómo se guardan en el expediente. Funciones puras, sin React.
 */
import { ESTADOS } from './pensum.js';

/** Estados que el estudiante puede elegir al marcar una materia. */
export const ESTADOS_ELEGIBLES = [
  ESTADOS.APROBADA,
  ESTADOS.EN_CURSO,
  ESTADOS.REPROBADA,
  ESTADOS.RETIRADA,
];

/** Cómo se muestra cada estado elegible. */
export const ETIQUETAS_ESTADO = {
  [ESTADOS.APROBADA]: 'Aprobada',
  [ESTADOS.EN_CURSO]: 'En curso',
  [ESTADOS.REPROBADA]: 'Reprobada',
  [ESTADOS.RETIRADA]: 'Retirada',
};

const PATRON_CUATRIMESTRE = /^(\d{4})-([1-3])$/;
const MESES = { 1: 'Ene–Abr', 2: 'May–Ago', 3: 'Sep–Dic' };

/** Solo las materias aprobadas o reprobadas llevan nota final. */
export function estadoLlevaNota(estado) {
  return estado === ESTADOS.APROBADA || estado === ESTADOS.REPROBADA;
}

/** Convierte lo que escribe el usuario en número; vacío es null y lo inválido es NaN. */
function leerNumero(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string' && valor.trim() === '') return null;
  return Number(valor);
}

/**
 * Revisa los datos del formulario de una materia cursada.
 * @param {{ estado?: string, notaFinal?: number | string | null, cuatrimestreCursado?: string, dificultad?: number | string | null }} formulario
 * @param {{ umbralAprobar?: number }} [opciones]
 * @returns {{ valida: boolean, errores: Record<string, string> }}
 */
export function validarCursada(formulario, { umbralAprobar = 70 } = {}) {
  const errores = {};
  const { estado } = formulario;

  if (!ESTADOS_ELEGIBLES.includes(estado)) {
    errores.estado = 'Elige el estado de la materia';
  }

  if (estadoLlevaNota(estado)) {
    const nota = leerNumero(formulario.notaFinal);
    if (nota === null) {
      errores.notaFinal = 'Escribe la nota final, de 0 a 100';
    } else if (Number.isNaN(nota) || nota < 0 || nota > 100) {
      errores.notaFinal = 'La nota debe estar entre 0 y 100';
    } else if (estado === ESTADOS.APROBADA && nota < umbralAprobar) {
      errores.notaFinal = `Una materia aprobada necesita ${umbralAprobar} o más`;
    } else if (estado === ESTADOS.REPROBADA && nota >= umbralAprobar) {
      errores.notaFinal = `Una materia reprobada tiene menos de ${umbralAprobar}`;
    }
  }

  if (!PATRON_CUATRIMESTRE.test(formulario.cuatrimestreCursado ?? '')) {
    errores.cuatrimestreCursado = 'Elige el cuatrimestre en que la cursaste';
  }

  const dificultad = leerNumero(formulario.dificultad);
  if (dificultad !== null && (!Number.isInteger(dificultad) || dificultad < 1 || dificultad > 5)) {
    errores.dificultad = 'La dificultad va del 1 al 5';
  }

  return { valida: Object.keys(errores).length === 0, errores };
}

/**
 * Convierte el formulario, ya validado, en lo que se guarda en el expediente.
 * La letra y los puntos no se guardan: se calculan siempre a partir de la nota.
 */
export function construirCursada(codigo, formulario) {
  return {
    codigo,
    estado: formulario.estado,
    notaFinal: estadoLlevaNota(formulario.estado) ? Number(formulario.notaFinal) : null,
    cuatrimestreCursado: formulario.cuatrimestreCursado,
    dificultad: leerNumero(formulario.dificultad),
  };
}

/** Valores iniciales del formulario: vacíos, o los de una cursada que ya existe. */
export function formularioInicial(cursada) {
  return {
    estado: cursada?.estado ?? '',
    notaFinal: cursada?.notaFinal ?? '',
    cuatrimestreCursado: cursada?.cuatrimestreCursado ?? '',
    dificultad: cursada?.dificultad ?? '',
  };
}

/** «2026-3» se muestra como «Sep–Dic 2026»; un valor inválido da texto vacío. */
export function etiquetaCuatrimestre(valor) {
  const partes = PATRON_CUATRIMESTRE.exec(valor ?? '');
  return partes ? `${MESES[partes[2]]} ${partes[1]}` : '';
}

/** Cuatrimestres cursados posibles, tres por año, entre los dos años dados. */
export function listarCuatrimestres(anioInicial, anioFinal) {
  const lista = [];
  for (let anio = anioInicial; anio <= anioFinal; anio += 1) {
    for (const numero of [1, 2, 3]) {
      const valor = `${anio}-${numero}`;
      lista.push({ valor, etiqueta: etiquetaCuatrimestre(valor) });
    }
  }
  return lista;
}

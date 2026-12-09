import { ESTADOS, indicePorCodigo, resumenCreditos } from './pensum.js';
import {
  MAXIMO_NOTIFY,
  UMBRAL_NOTIFY,
  agruparPorCuatrimestre,
  cuatrimestresAbiertos,
  gpa,
  materiasCalificadas,
  promedioBase100,
} from './promedios.js';

export const HITOS_CARRERA = Object.freeze([25, 50, 75, 100]);

function creditosDe(materias = []) {
  return materias.reduce((total, materia) => total + materia.creditos, 0);
}

export function historialCuatrimestres(
  cursadas = [],
  materias = [],
  { umbralNotify = UMBRAL_NOTIFY } = {},
) {
  const abiertos = cuatrimestresAbiertos(cursadas);
  const grupos = agruparPorCuatrimestre(materiasCalificadas(cursadas, materias));
  const acumuladas = [];

  return grupos.map(({ cuatrimestre, materias: delCuatrimestre }) => {
    acumuladas.push(...delCuatrimestre);
    const promedio = promedioBase100(delCuatrimestre);
    const abierto = abiertos.has(cuatrimestre);

    return {
      cuatrimestre,
      materias: delCuatrimestre,
      creditos: creditosDe(delCuatrimestre),
      promedio,
      gpa: gpa(delCuatrimestre),
      promedioAcumulado: promedioBase100(acumuladas),
      gpaAcumulado: gpa(acumuladas),
      abierto,
      notify: !abierto && promedio !== null && promedio < umbralNotify,
    };
  });
}

export function hitosCarrera(cursadas = [], materias = []) {
  const resumen = resumenCreditos(cursadas, materias);
  const indice = indicePorCodigo(materias);
  const porCuatrimestre = new Map();

  for (const cursada of cursadas) {
    if (cursada.estado !== ESTADOS.APROBADA) continue;
    const periodo = cursada.cuatrimestreCursado ?? 'sin-cuatrimestre';
    const creditos = indice.get(cursada.codigo)?.creditos ?? 0;
    porCuatrimestre.set(periodo, (porCuatrimestre.get(periodo) ?? 0) + creditos);
  }

  const acumulados = [];
  let acumulado = 0;
  for (const [periodo, creditos] of [...porCuatrimestre.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    acumulado += creditos;
    acumulados.push({ periodo, creditos: acumulado });
  }

  return HITOS_CARRERA.map((porcentaje) => {
    const creditosMeta = Math.ceil((resumen.total * porcentaje) / 100);
    const alcanzado = resumen.total > 0 && resumen.aprobados >= creditosMeta;
    const alcanzadoEn = alcanzado
      ? (acumulados.find((fila) => fila.creditos >= creditosMeta)?.periodo ?? null)
      : null;

    return {
      porcentaje,
      creditosMeta,
      alcanzado,
      alcanzadoEn,
      faltan: Math.max(0, creditosMeta - resumen.aprobados),
    };
  });
}

export function rachaCuatrimestres(historial = [], { umbral = UMBRAL_NOTIFY } = {}) {
  const cerrados = historial.filter(
    (cuatrimestre) => !cuatrimestre.abierto && cuatrimestre.promedio !== null,
  );
  const cumple = (cuatrimestre) => cuatrimestre.promedio >= umbral;

  let actual = 0;
  let maxima = 0;
  for (const cuatrimestre of cerrados) {
    if (cumple(cuatrimestre)) {
      actual += 1;
      if (actual > maxima) maxima = actual;
    } else {
      actual = 0;
    }
  }

  let alFinal = 0;
  for (let i = cerrados.length - 1; i >= 0 && cumple(cerrados[i]); i -= 1) {
    alFinal += 1;
  }

  return { actual: alFinal, maxima, umbral };
}

export function logrosMotivacion({ historial = [], hitos = [], racha = {}, creditos = {} } = {}) {
  const cerrados = historial.filter((cuatrimestre) => !cuatrimestre.abierto);
  const materiasCerradas = cerrados.flatMap((cuatrimestre) => cuatrimestre.materias ?? []);
  const aprobados = creditos.aprobados ?? 0;
  const rachaMaxima = racha.maxima ?? 0;

  return [
    {
      id: 'primer-paso',
      marca: '01',
      titulo: 'Primer paso',
      descripcion: 'Aprueba tu primera materia.',
      conseguido: aprobados > 0,
      progreso: null,
    },
    {
      id: 'primer-cuatrimestre',
      marca: '02',
      titulo: 'Primer cuatrimestre',
      descripcion: 'Cierra un cuatrimestre con notas.',
      conseguido: cerrados.length > 0,
      progreso: null,
    },
    ...hitos.map((hito) => ({
      id: `hito-${hito.porcentaje}`,
      marca: String(hito.porcentaje),
      titulo: `Hito ${hito.porcentaje} %`,
      descripcion: `Llega a ${hito.creditosMeta} créditos aprobados.`,
      conseguido: hito.alcanzado,
      progreso: { actual: aprobados, meta: hito.creditosMeta },
    })),
    {
      id: 'cuatrimestre-perfecto',
      marca: 'A',
      titulo: 'Cuatrimestre perfecto',
      descripcion: 'Termina un cuatrimestre con GPA 4.0.',
      conseguido: cerrados.some((cuatrimestre) => cuatrimestre.gpa === 4),
      progreso: null,
    },
    {
      id: 'nota-perfecta',
      marca: '100',
      titulo: 'Nota perfecta',
      descripcion: 'Saca 100 en una materia cerrada.',
      conseguido: materiasCerradas.some((materia) => materia.nota === 100),
      progreso: null,
    },
    {
      id: 'beca-intacta',
      marca: '0',
      titulo: 'Beca intacta',
      descripcion: 'Suma 3 cuatrimestres cerrados sin notify.',
      conseguido: cerrados.length >= 3 && cerrados.every((cuatrimestre) => !cuatrimestre.notify),
      progreso: null,
    },
    {
      id: 'racha-3',
      marca: '3',
      titulo: 'Racha de 3',
      descripcion: `Encadena 3 cuatrimestres con promedio de ${racha.umbral ?? UMBRAL_NOTIFY} o más.`,
      conseguido: rachaMaxima >= 3,
      progreso: { actual: rachaMaxima, meta: 3 },
    },
    {
      id: 'racha-5',
      marca: '5',
      titulo: 'Racha de 5',
      descripcion: `Encadena 5 cuatrimestres con promedio de ${racha.umbral ?? UMBRAL_NOTIFY} o más.`,
      conseguido: rachaMaxima >= 5,
      progreso: { actual: rachaMaxima, meta: 5 },
    },
  ];
}

export function resumenMotivacion(cursadas = [], materias = [], opciones = {}) {
  const { umbralNotify = UMBRAL_NOTIFY } = opciones;
  const historial = historialCuatrimestres(cursadas, materias, { umbralNotify });
  const hitos = hitosCarrera(cursadas, materias);
  const creditos = resumenCreditos(cursadas, materias);
  const racha = rachaCuatrimestres(historial, { umbral: umbralNotify });
  const logros = logrosMotivacion({ historial, hitos, racha, creditos });
  const ultimo = historial[historial.length - 1];
  const notificaciones = historial.filter((cuatrimestre) => cuatrimestre.notify).length;

  return {
    historial,
    hitos,
    creditos,
    racha,
    logros,
    acumulado: {
      promedio: ultimo?.promedioAcumulado ?? null,
      gpa: ultimo?.gpaAcumulado ?? null,
    },
    notificaciones: {
      cantidad: notificaciones,
      maximo: MAXIMO_NOTIFY,
      perdida: notificaciones >= MAXIMO_NOTIFY,
    },
  };
}

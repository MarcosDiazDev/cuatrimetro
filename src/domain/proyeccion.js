/**
 * Fase 5 — Proyección y selección de materias. Funciones puras, sin React.
 *
 * Todas las funciones reciben el pensum completo (array de materias) y las
 * materias cursadas del expediente. Devuelven datos que la interfaz muestra
 * directamente, sin que la UI tenga que hacer cálculos.
 */

import { ESTADOS, indicePorCodigo } from './pensum.js';

// ── Utilidades internas ────────────────────────────────────────────────────

/** Códigos aprobados como Set, para consultas O(1). */
export function codigosAprobados(cursadas) {
  return new Set(cursadas.filter((c) => c.estado === ESTADOS.APROBADA).map((c) => c.codigo));
}

/** Códigos en curso como Set. */
export function codigosEnCurso(cursadas) {
  return new Set(cursadas.filter((c) => c.estado === ESTADOS.EN_CURSO).map((c) => c.codigo));
}

/** Todos los códigos registrados (aprobados + en curso + reprobados + retirados). */
export function codigosRegistrados(cursadas) {
  return new Set(cursadas.map((c) => c.codigo));
}

// ── Disponibilidad ─────────────────────────────────────────────────────────

/**
 * Si todos los prerrequisitos de una materia están aprobados.
 * Las materias sin prerrequisitos siempre tienen sus requisitos cumplidos.
 * @param {object} materia
 * @param {Set<string>} aprobadosSet
 */
export function prereqsCumplidos(materia, aprobadosSet) {
  return materia.prerrequisitos.every((codigo) => aprobadosSet.has(codigo));
}

/**
 * Si los correquisitos de una materia están aprobados O en curso junto con ella.
 * @param {object} materia
 * @param {Set<string>} aprobadosSet
 * @param {Set<string>} enCursoSet
 */
export function correqsCumplidos(materia, aprobadosSet, enCursoSet) {
  return (materia.correquisitos ?? []).every(
    (codigo) => aprobadosSet.has(codigo) || enCursoSet.has(codigo),
  );
}

/**
 * Clasifica cada materia pendiente como `disponible` o `bloqueada`.
 * - disponible: prereqs cumplidos y no aprobada ni en curso ya.
 * - bloqueada: algún prereq falta.
 * Las aprobadas y en curso se omiten (no son pendientes).
 *
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @returns {Array<{ materia: object, disponible: boolean, faltanPrereqs: string[] }>}
 */
export function clasificarDisponibilidad(cursadas, materias) {
  const aprobadosSet = codigosAprobados(cursadas);
  const enCursoSet = codigosEnCurso(cursadas);
  const registradosSet = codigosRegistrados(cursadas);

  return materias
    .filter((m) => !aprobadosSet.has(m.codigo) && !enCursoSet.has(m.codigo))
    .map((materia) => {
      const faltanPrereqs = materia.prerrequisitos.filter((codigo) => !aprobadosSet.has(codigo));
      const faltanCorreqs = compartiblesCorrequisitos(materia, aprobadosSet, enCursoSet);
      return {
        materia,
        disponible: faltanPrereqs.length === 0 && faltanCorreqs.length === 0,
        faltanPrereqs,
        faltanCorreqs,
        yaRegistrada: registradosSet.has(materia.codigo), // reprobada o retirada
      };
    });
}

/**
 * Correquisitos que todavía no están aprobados ni en curso. Un correquisito se
 * puede llevar junto con la materia, así que solo bloquea si no está en ninguno
 * de los dos conjuntos.
 * @param {object} materia
 * @param {Set<string>} aprobadosSet
 * @param {Set<string>} enCursoSet
 * @returns {string[]}
 */
export function compartiblesCorrequisitos(materia, aprobadosSet, enCursoSet) {
  return (materia.correquisitos ?? []).filter(
    (codigo) => !aprobadosSet.has(codigo) && !enCursoSet.has(codigo),
  );
}

// ── Importancia y ruta crítica ─────────────────────────────────────────────

/**
 * Construye el grafo de dependencias invertido: para cada materia, qué otras
 * materias la necesitan directamente como prerrequisito.
 * @param {object[]} materias
 * @returns {Map<string, string[]>}  codigo → [códigos que lo necesitan]
 */
export function grafoDependencias(materias) {
  const grafo = new Map(materias.map((m) => [m.codigo, []]));
  for (const materia of materias) {
    for (const prereq of materia.prerrequisitos) {
      if (grafo.has(prereq)) {
        grafo.get(prereq).push(materia.codigo);
      }
    }
  }
  return grafo;
}

/**
 * Importancia de cada materia: cuántas materias (directas + transitivas)
 * dependen de ella. Se calcula con BFS sobre el grafo invertido.
 * @param {object[]} materias
 * @returns {Map<string, number>}  codigo → cantidad de dependientes
 */
export function calcularImportancia(materias) {
  const grafo = grafoDependencias(materias);
  const resultado = new Map();

  for (const [codigo] of grafo) {
    // BFS desde este nodo
    const visitados = new Set();
    const cola = [codigo];
    while (cola.length > 0) {
      const actual = cola.shift();
      for (const dependiente of grafo.get(actual) ?? []) {
        if (!visitados.has(dependiente)) {
          visitados.add(dependiente);
          cola.push(dependiente);
        }
      }
    }
    resultado.set(codigo, visitados.size);
  }
  return resultado;
}

/**
 * Longitud del camino más largo desde una materia hasta graduarse, contando
 * materias pendientes. Es la profundidad de la ruta crítica que pasa por ella.
 * Se calcula con DFS + memoización sobre el grafo de prerrequisitos directo.
 * @param {object[]} materias
 * @param {Set<string>} aprobadosSet
 * @returns {Map<string, number>}  codigo → profundidad en la ruta crítica
 */
export function calcularRutaCritica(materias, aprobadosSet) {
  const indice = indicePorCodigo(materias);
  const grafo = grafoDependencias(materias);
  const memo = new Map();

  function profundidad(codigo) {
    if (memo.has(codigo)) return memo.get(codigo);
    if (aprobadosSet.has(codigo)) {
      memo.set(codigo, 0);
      return 0;
    }
    const materia = indice.get(codigo);
    if (!materia) {
      memo.set(codigo, 0);
      return 0;
    }
    // Longitud de la ruta: 1 + el máximo de las materias que dependen de esta.
    const dependientes = grafo.get(codigo) ?? [];
    const max = dependientes.length === 0 ? 0 : Math.max(...dependientes.map(profundidad));
    const valor = 1 + max;
    memo.set(codigo, valor);
    return valor;
  }

  for (const materia of materias) {
    profundidad(materia.codigo);
  }
  return memo;
}

/**
 * Lista de materias en la ruta crítica: las pendientes que forman la cadena
 * más larga de dependencias para llegar a graduarse. Ordena por profundidad
 * descendente (la más crítica primero).
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @returns {Array<{ materia: object, profundidad: number, importancia: number }>}
 */
export function rutaCritica(cursadas, materias) {
  const aprobadosSet = codigosAprobados(cursadas);
  const enCursoSet = codigosEnCurso(cursadas);
  const profundidades = calcularRutaCritica(materias, aprobadosSet);
  const importancias = calcularImportancia(materias);

  return materias
    .filter((m) => !aprobadosSet.has(m.codigo) && !enCursoSet.has(m.codigo))
    .map((m) => ({
      materia: m,
      profundidad: profundidades.get(m.codigo) ?? 0,
      importancia: importancias.get(m.codigo) ?? 0,
    }))
    .sort((a, b) => b.profundidad - a.profundidad || b.importancia - a.importancia);
}

// ── Proyección de graduación ───────────────────────────────────────────────

/** Cuatrimestres por año. */
export const CUATRIMESTRES_POR_ANO = 3;

/** Cargas predefinidas en créditos por cuatrimestre. */
export const CARGAS = Object.freeze({
  baja: 12,
  media: 19,
  alta: 24,
});

/**
 * Cuatrimestres que faltan para graduarse dado un ritmo (créditos por periodo).
 * Usa los créditos pendientes (no aprobados, no en curso como proxy de
 * «ya comprometidos»). Nunca devuelve menos de 1 si quedan créditos.
 * @param {number} creditosPendientes
 * @param {number} cargaPorCuatrimestre
 * @returns {number}
 */
export function cuatrimestresParaGraduarse(creditosPendientes, cargaPorCuatrimestre) {
  if (creditosPendientes <= 0) return 0;
  if (cargaPorCuatrimestre <= 0) return Infinity;
  return Math.ceil(creditosPendientes / cargaPorCuatrimestre);
}

/**
 * Proyección de graduación completa: para cada carga (baja, media, alta) y
 * para el ritmo real del estudiante, calcula cuántos cuatrimestres y años
 * quedan, y la fecha aproximada de graduación.
 *
 * El ritmo real se calcula como el promedio de créditos por cuatrimestre
 * cursado (contando solo los que tienen al menos una materia aprobada).
 *
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @param {{ horasPasantia?: number, horasPasantiaAcumuladas?: number }} [opciones]
 * @returns {{
 *   creditosAprobados: number,
 *   creditosPendientes: number,
 *   horasPasantia: number,
 *   horasPasantiaAcumuladas: number,
 *   ritmoReal: number | null,
 *   proyecciones: Record<string, { cuatrimestres: number, anos: number, etiqueta: string } | null>,
 * }}
 */
export function proyeccionGraduacion(cursadas, materias, opciones = {}) {
  const { horasPasantia = 400, horasPasantiaAcumuladas = 0 } = opciones;
  const indice = indicePorCodigo(materias);

  // Créditos aprobados y pendientes
  let creditosAprobados = 0;
  const cuatrimestresCursados = new Set();

  for (const cursada of cursadas) {
    if (cursada.estado === ESTADOS.APROBADA) {
      creditosAprobados += indice.get(cursada.codigo)?.creditos ?? 0;
      if (cursada.cuatrimestreCursado) {
        cuatrimestresCursados.add(cursada.cuatrimestreCursado);
      }
    }
  }

  const totalCreditos = materias.reduce((s, m) => s + m.creditos, 0);
  const creditosPendientes = Math.max(0, totalCreditos - creditosAprobados);

  // Ritmo real: créditos aprobados ÷ cuatrimestres con aprobadas
  const ritmoReal =
    cuatrimestresCursados.size > 0 ? creditosAprobados / cuatrimestresCursados.size : null;

  // Función para etiquetar la fecha aproximada
  function etiquetarFecha(cuatrimestres) {
    if (cuatrimestres === 0) return 'Ya estás listo';
    if (!isFinite(cuatrimestres)) return null;
    const hoy = new Date();
    const mesActual = hoy.getMonth(); // 0-11
    // Cuatrimestres del ITLA: Ene-Abr (0), May-Ago (1), Sep-Dic (2)
    const periodoActual = mesActual < 4 ? 0 : mesActual < 8 ? 1 : 2;
    const periodoFuturo = periodoActual + cuatrimestres;
    const anosExtra = Math.floor(periodoFuturo / CUATRIMESTRES_POR_ANO);
    const periodoDentroAnio = periodoFuturo % CUATRIMESTRES_POR_ANO;
    const anio = hoy.getFullYear() + anosExtra;
    const nombres = ['Ene–Abr', 'May–Ago', 'Sep–Dic'];
    return `${nombres[periodoDentroAnio]} ${anio}`;
  }

  const proyecciones = {};
  for (const [nombre, carga] of Object.entries(CARGAS)) {
    const cuatrimestres = cuatrimestresParaGraduarse(creditosPendientes, carga);
    proyecciones[nombre] = {
      carga,
      cuatrimestres,
      anos: cuatrimestres / CUATRIMESTRES_POR_ANO,
      etiqueta: etiquetarFecha(cuatrimestres),
    };
  }

  if (ritmoReal !== null) {
    const cuatrimestres = cuatrimestresParaGraduarse(creditosPendientes, ritmoReal);
    proyecciones.tuRitmo = {
      carga: Math.round(ritmoReal * 10) / 10,
      cuatrimestres,
      anos: cuatrimestres / CUATRIMESTRES_POR_ANO,
      etiqueta: etiquetarFecha(cuatrimestres),
    };
  } else {
    proyecciones.tuRitmo = null;
  }

  return {
    creditosAprobados,
    creditosPendientes,
    horasPasantia,
    horasPasantiaAcumuladas,
    ritmoReal,
    proyecciones,
  };
}

// ── Barra de progreso ─────────────────────────────────────────────────────

/**
 * Progreso de la carrera en créditos y en horas de pasantía, para la barra.
 * Acepta los totales del pensum o los calcula de las materias.
 *
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @param {{ totalCreditos?: number, horasPasantia?: number, horasPasantiaAcumuladas?: number }} [opciones]
 * @returns {{
 *   creditos: { aprobados: number, enCurso: number, total: number, porcentaje: number },
 *   pasantia: { acumuladas: number, total: number, porcentaje: number },
 * }}
 */
export function progreso(cursadas, materias, opciones = {}) {
  const indice = indicePorCodigo(materias);
  const totalCreditos = opciones.totalCreditos ?? materias.reduce((s, m) => s + m.creditos, 0);
  const totalHoras = opciones.horasPasantia ?? 400;
  const acumuladas = opciones.horasPasantiaAcumuladas ?? 0;

  let aprobados = 0;
  let enCurso = 0;
  for (const cursada of cursadas) {
    const creditos = indice.get(cursada.codigo)?.creditos ?? 0;
    if (cursada.estado === ESTADOS.APROBADA) aprobados += creditos;
    else if (cursada.estado === ESTADOS.EN_CURSO) enCurso += creditos;
  }

  const porcentajeCreditos =
    totalCreditos === 0 ? 0 : Math.round((aprobados / totalCreditos) * 100);
  const porcentajePasantia =
    totalHoras === 0 ? 0 : Math.min(100, Math.round((acumuladas / totalHoras) * 100));

  return {
    creditos: { aprobados, enCurso, total: totalCreditos, porcentaje: porcentajeCreditos },
    pasantia: { acumuladas, total: totalHoras, porcentaje: porcentajePasantia },
  };
}

// ── Asistente de selección y Plan B ───────────────────────────────────────
/**
 * Puntaje de prioridad para el asistente de selección. Combina:
 * - Importancia (cuántas materias depende de esta): peso alto
 * - Profundidad en ruta crítica: peso medio
 * - Créditos (más créditos = más avance): peso bajo
 * - Dificultad percibida (1-5, menos dificultad = más prioridad si se busca seguridad):
 *   en modo «seguridad», penaliza las difíciles; en modo «avance», las prioriza.
 *
 * @param {{ importancia: number, profundidad: number, creditos: number, dificultad?: number | null }} datos
 * @param {{ modo?: 'avance' | 'seguridad' }} [opciones]
 * @returns {number}
 */
export function puntajePrioridad(datos, { modo = 'avance' } = {}) {
  const { importancia, profundidad, creditos, dificultad } = datos;
  const dif = dificultad ?? 3; // neutral si no se conoce
  const factorDificultad = modo === 'avance' ? dif / 5 : (6 - dif) / 5;
  return importancia * 10 + profundidad * 5 + creditos * 2 + factorDificultad * 3;
}

/**
 * Asistente de selección: materias disponibles ordenadas por prioridad.
 * Respeta la carga máxima en créditos y marca cuáles son el «Plan A»
 * (recomendadas) y cuáles el «Plan B» (alternativas si se llenan los cupos).
 *
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @param {{ cargaMaxima?: number, modo?: 'avance' | 'seguridad', dificultades?: Map<string, number> }} [opciones]
 * @returns {{
 *   planA: Array<{ materia: object, importancia: number, profundidad: number, puntaje: number }>,
 *   planB: Array<{ materia: object, importancia: number, profundidad: number, puntaje: number }>,
 *   disponibles: Array<{ materia: object, importancia: number, profundidad: number, puntaje: number }>,
 * }}
 */
export function asistente(cursadas, materias, opciones = {}) {
  const { cargaMaxima = CARGAS.media, modo = 'avance', dificultades = new Map() } = opciones;

  const aprobadosSet = codigosAprobados(cursadas);
  const enCursoSet = codigosEnCurso(cursadas);
  const importancias = calcularImportancia(materias);
  const profundidades = calcularRutaCritica(materias, aprobadosSet);

  // Materias disponibles: prereqs y correquisitos cumplidos y no cursadas aún
  const disponibles = materias
    .filter(
      (m) =>
        !aprobadosSet.has(m.codigo) &&
        !enCursoSet.has(m.codigo) &&
        prereqsCumplidos(m, aprobadosSet) &&
        correqsCumplidos(m, aprobadosSet, enCursoSet),
    )
    .map((m) => {
      const importancia = importancias.get(m.codigo) ?? 0;
      const profundidad = profundidades.get(m.codigo) ?? 0;
      const dificultad = dificultades.get(m.codigo) ?? null;
      const puntaje = puntajePrioridad(
        { importancia, profundidad, creditos: m.creditos, dificultad },
        { modo },
      );
      return { materia: m, importancia, profundidad, puntaje, dificultad };
    })
    .sort((a, b) => b.puntaje - a.puntaje);

  // Plan A: las de mayor prioridad que caben en la carga. Las materias de 0
  // créditos entran siempre que quede algún hueco (no consumen la carga).
  const planA = [];
  let creditosUsados = 0;
  for (const item of disponibles) {
    const creditos = item.materia.creditos;
    if (creditos === 0) {
      if (creditosUsados < cargaMaxima) planA.push(item);
      continue;
    }
    if (creditosUsados + creditos <= cargaMaxima) {
      planA.push(item);
      creditosUsados += creditos;
    }
  }

  // Plan B: las que quedaron fuera del Plan A, por prioridad
  const codigosPlanA = new Set(planA.map((i) => i.materia.codigo));
  const planB = disponibles.filter((i) => !codigosPlanA.has(i.materia.codigo));

  return { planA, planB, disponibles };
}

// ── Nodos del mapa de prerrequisitos ──────────────────────────────────────

/**
 * Datos para renderizar el mapa de prerrequisitos como grafo dirigido.
 * Devuelve nodos (con su estado y posición sugerida) y aristas.
 *
 * La posición sugerida usa el cuatrimestre del pensum como columna y el índice
 * dentro del cuatrimestre como fila, para un layout de cuadrícula simple.
 *
 * @param {object[]} cursadas
 * @param {object[]} materias
 * @returns {{
 *   nodos: Array<{ codigo: string, nombre: string, creditos: number, estado: string, col: number, fila: number, importancia: number }>,
 *   aristas: Array<{ desde: string, hasta: string }>,
 * }}
 */
export function datosMapa(cursadas, materias) {
  const aprobadosSet = codigosAprobados(cursadas);
  const enCursoSet = codigosEnCurso(cursadas);
  const importancias = calcularImportancia(materias);
  const grupos = new Map();

  for (const m of materias) {
    if (!grupos.has(m.cuatrimestre)) grupos.set(m.cuatrimestre, []);
    grupos.get(m.cuatrimestre).push(m);
  }

  const nodos = materias.map((m) => {
    const fila = grupos.get(m.cuatrimestre).indexOf(m);
    let estado = 'pendiente';
    if (aprobadosSet.has(m.codigo)) estado = 'aprobada';
    else if (enCursoSet.has(m.codigo)) estado = 'en-curso';
    else if (prereqsCumplidos(m, aprobadosSet)) estado = 'disponible';

    return {
      codigo: m.codigo,
      nombre: m.nombre,
      creditos: m.creditos,
      estado,
      col: m.cuatrimestre - 1,
      fila,
      importancia: importancias.get(m.codigo) ?? 0,
    };
  });

  const aristas = [];
  for (const m of materias) {
    for (const prereq of m.prerrequisitos) {
      aristas.push({ desde: prereq, hasta: m.codigo });
    }
  }

  return { nodos, aristas };
}

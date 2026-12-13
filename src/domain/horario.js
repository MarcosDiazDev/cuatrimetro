/**
 * Reglas puras para el horario: secciones candidatas, choques entre clases,
 * calendario semanal y exportación a Google Calendar en formato ICS.
 */
import { esPendiente, notaDeMateria } from './notas.js';
import { ESTADOS } from './pensum.js';

/** Días de la semana, con el número que usa `Date#getDay` y el código de ICS. */
export const DIAS = Object.freeze([
  { valor: 1, etiqueta: 'Lunes', corta: 'Lun', ics: 'MO' },
  { valor: 2, etiqueta: 'Martes', corta: 'Mar', ics: 'TU' },
  { valor: 3, etiqueta: 'Miércoles', corta: 'Mié', ics: 'WE' },
  { valor: 4, etiqueta: 'Jueves', corta: 'Jue', ics: 'TH' },
  { valor: 5, etiqueta: 'Viernes', corta: 'Vie', ics: 'FR' },
  { valor: 6, etiqueta: 'Sábado', corta: 'Sáb', ics: 'SA' },
  { valor: 0, etiqueta: 'Domingo', corta: 'Dom', ics: 'SU' },
]);

/** Modalidades de cursada que se pueden elegir. */
export const MODALIDADES = Object.freeze([
  { valor: 'presencial', etiqueta: 'Presencial' },
  { valor: 'virtual', etiqueta: 'Virtual' },
  { valor: 'semipresencial', etiqueta: 'Semipresencial' },
]);

const PATRON_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const SEMANAS_POR_DEFECTO = 16;

const ALIAS_DIAS = Object.freeze({
  lunes: 1,
  lun: 1,
  martes: 2,
  mar: 2,
  miercoles: 3,
  mie: 3,
  mier: 3,
  jueves: 4,
  jue: 4,
  viernes: 5,
  vie: 5,
  sabado: 6,
  sab: 6,
  domingo: 0,
  dom: 0,
});

/** Pasa un texto a minúsculas y sin acentos para reconocer días y horas. */
function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Lee un horario pegado en texto, con una línea por bloque:
 * «Lunes 08:00-09:30» o «Miércoles de 10:00 a 11:30».
 * @param {string} texto
 * @returns {{ valido: boolean, bloques: Array<{ dia: number, inicio: string, fin: string }>, errores: string[] }}
 */
export function parsearHorarioPegado(texto) {
  const lineas = String(texto ?? '')
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean);
  const bloques = [];
  const errores = [];

  if (lineas.length === 0) {
    return {
      valido: false,
      bloques,
      errores: ['Pega al menos una línea con día y hora, por ejemplo «Lunes 08:00-09:30».'],
    };
  }

  lineas.forEach((linea, indice) => {
    const normalizada = normalizarTexto(linea);
    const dias = [
      ...new Set(
        normalizada
          .split(/[^a-z]+/)
          .map((token) => ALIAS_DIAS[token])
          .filter((dia) => dia !== undefined),
      ),
    ];

    if (dias.length === 0) {
      errores.push(`Línea ${indice + 1}: no reconozco el día.`);
      return;
    }
    if (dias.length > 1) {
      errores.push(`Línea ${indice + 1}: escribe un solo día por línea.`);
      return;
    }

    const rangos = [
      ...normalizada.matchAll(/(\d{1,2}):(\d{2})\s*(?:-|–|—|a|hasta)\s*(\d{1,2}):(\d{2})/g),
    ];
    if (rangos.length === 0) {
      errores.push(`Línea ${indice + 1}: no reconozco una hora como 08:00-09:30.`);
      return;
    }

    rangos.forEach(([, horasInicio, minutosInicio, horasFin, minutosFin]) => {
      const inicio = `${horasInicio.padStart(2, '0')}:${minutosInicio}`;
      const fin = `${horasFin.padStart(2, '0')}:${minutosFin}`;
      const inicioMinutos = horaAMinutos(inicio);
      const finMinutos = horaAMinutos(fin);
      if (inicioMinutos === null || finMinutos === null) {
        errores.push(`Línea ${indice + 1}: la hora no es válida.`);
        return;
      }
      if (finMinutos <= inicioMinutos) {
        errores.push(`Línea ${indice + 1}: la hora de fin debe ser posterior al inicio.`);
        return;
      }
      bloques.push({ dia: dias[0], inicio, fin });
    });
  });

  return { valido: errores.length === 0 && bloques.length > 0, bloques, errores };
}

/** Etiqueta de un día; un valor desconocido devuelve una cadena vacía. */
export function etiquetaDia(dia) {
  return DIAS.find((opcion) => opcion.valor === Number(dia))?.etiqueta ?? '';
}

/** Etiqueta de una modalidad; un valor desconocido devuelve una cadena vacía. */
export function etiquetaModalidad(modalidad) {
  return MODALIDADES.find((opcion) => opcion.valor === modalidad)?.etiqueta ?? '';
}

/** Primer bloque de horario vacío para el formulario. */
export function bloqueVacio() {
  return { dia: '', inicio: '', fin: '' };
}

/** Formulario inicial de una sección, vacío o con los datos de una existente. */
export function formularioSeccionInicial(seccion) {
  return {
    profesor: seccion?.profesor ?? '',
    modalidad: seccion?.modalidad ?? '',
    aula: seccion?.aula ?? '',
    horarios:
      seccion?.horarios?.length > 0
        ? seccion.horarios.map(({ dia, inicio, fin }) => ({
            dia: String(dia),
            inicio,
            fin,
          }))
        : [bloqueVacio()],
  };
}

/** Convierte una hora HH:MM en minutos desde la medianoche, o null si no vale. */
export function horaAMinutos(hora) {
  if (!PATRON_HORA.test(hora ?? '')) return null;
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * Revisa el formulario de una sección.
 * @param {{ profesor?: string, modalidad?: string, aula?: string, horarios?: Array<{ dia?: string | number, inicio?: string, fin?: string }> }} formulario
 * @returns {{ valida: boolean, errores: Record<string, string> }}
 */
export function validarSeccion(formulario) {
  const errores = {};

  if (!MODALIDADES.some((opcion) => opcion.valor === formulario.modalidad)) {
    errores.modalidad = 'Elige la modalidad';
  }

  const horarios = formulario.horarios;
  if (!Array.isArray(horarios) || horarios.length === 0) {
    errores.horarios = 'Agrega al menos un bloque de horario';
  } else {
    horarios.forEach((bloque, indice) => {
      const dia = Number(bloque.dia);
      if (!DIAS.some((opcion) => opcion.valor === dia)) {
        errores[`horarios.${indice}.dia`] = 'Elige el día';
      }
      const inicio = horaAMinutos(bloque.inicio);
      const fin = horaAMinutos(bloque.fin);
      if (inicio === null) {
        errores[`horarios.${indice}.inicio`] = 'Escribe la hora de inicio';
      }
      if (fin === null) {
        errores[`horarios.${indice}.fin`] = 'Escribe la hora de fin';
      } else if (inicio !== null && fin <= inicio) {
        errores[`horarios.${indice}.fin`] = 'La hora de fin debe ser posterior';
      }
    });
  }

  return { valida: Object.keys(errores).length === 0, errores };
}

/** Convierte un formulario validado en una sección guardable. */
export function construirSeccion(formulario, id) {
  return {
    id,
    profesor: String(formulario.profesor ?? '').trim(),
    modalidad: formulario.modalidad,
    aula: String(formulario.aula ?? '').trim(),
    horarios: formulario.horarios.map(({ dia, inicio, fin }) => ({
      dia: Number(dia),
      inicio,
      fin,
    })),
  };
}

/** La sección elegida de una cursada, o null si no hay ninguna válida. */
export function seccionElegida(cursada) {
  return (
    (cursada?.secciones ?? []).find((seccion) => seccion.id === cursada.seccionElegida) ?? null
  );
}

/**
 * Convierte las secciones elegidas en bloques de clase con el nombre de la
 * materia. Las materias que no están en el pensum usan su código.
 * @param {Array<object>} cursadas
 * @param {Array<object>} materias
 */
export function entradasHorario(cursadas = [], materias = []) {
  const nombres = new Map(materias.map((materia) => [materia.codigo, materia.nombre]));
  return cursadas.flatMap((cursada) => {
    const seccion = seccionElegida(cursada);
    if (!seccion) return [];
    return (seccion.horarios ?? []).map((bloque, indice) => ({
      id: `${cursada.codigo}-${seccion.id}-${indice}`,
      codigo: cursada.codigo,
      materia: nombres.get(cursada.codigo) ?? cursada.codigo,
      seccionId: seccion.id,
      profesor: seccion.profesor,
      modalidad: seccion.modalidad,
      aula: seccion.aula,
      dia: Number(bloque.dia),
      inicio: bloque.inicio,
      fin: bloque.fin,
    }));
  });
}

/** Choques entre bloques de clase del mismo día. Devuelve cada pareja una vez. */
export function detectarChoques(entradas = []) {
  const ordenadas = [...entradas].sort(
    (a, b) => Number(a.dia) - Number(b.dia) || horaAMinutos(a.inicio) - horaAMinutos(b.inicio),
  );
  const choques = [];

  for (let i = 0; i < ordenadas.length; i += 1) {
    for (let j = i + 1; j < ordenadas.length; j += 1) {
      const a = ordenadas[i];
      const b = ordenadas[j];
      if (Number(a.dia) !== Number(b.dia)) continue;
      const inicio = Math.max(horaAMinutos(a.inicio), horaAMinutos(b.inicio));
      const fin = Math.min(horaAMinutos(a.fin), horaAMinutos(b.fin));
      if (inicio < fin) {
        choques.push({
          a,
          b,
          dia: Number(a.dia),
          inicio: minutosAHora(inicio),
          fin: minutosAHora(fin),
        });
      }
    }
  }

  return choques;
}

/** Choques en los que participa una entrada concreta. */
export function choquesDe(entrada, entradas = []) {
  return detectarChoques(entradas).filter(
    (choque) => choque.a.id === entrada.id || choque.b.id === entrada.id,
  );
}

/** Bloques de una semana agrupados por día, con los siete días siempre presentes. */
export function entradasPorDia(entradas = []) {
  return DIAS.map(({ valor, etiqueta, corta }) => ({
    dia: valor,
    etiqueta,
    corta,
    entradas: entradas
      .filter((entrada) => Number(entrada.dia) === valor)
      .sort((a, b) => horaAMinutos(a.inicio) - horaAMinutos(b.inicio)),
  }));
}

/** Materias en curso que todavía no tienen ninguna nota registrada. */
export function cursadasSinNotas(cursadas = []) {
  return cursadas.filter(
    (cursada) => cursada.estado === ESTADOS.EN_CURSO && notaDeMateria(cursada) === null,
  );
}

/** Fecha local en formato AAAA-MM-DD. */
export function fechaISO(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** Lunes de la semana de una fecha, a mediodía para evitar saltos de zona horaria. */
export function lunesDe(fecha = new Date()) {
  const dia = fecha.getDay();
  const lunes = new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate() - ((dia + 6) % 7),
    12,
  );
  return lunes;
}

/** Suma días a una fecha local sin mutar la original. */
export function sumarDias(fecha, dias) {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias, 12);
}

/**
 * Evaluaciones con fecha, ordenadas, listas para el calendario y la agenda.
 * @param {Array<object>} cursadas
 * @param {Array<object>} materias
 */
export function eventosEvaluaciones(cursadas = [], materias = []) {
  const nombres = new Map(materias.map((materia) => [materia.codigo, materia.nombre]));
  return cursadas
    .flatMap((cursada) =>
      (cursada.evaluaciones ?? [])
        .filter((evaluacion) => PATRON_FECHA.test(evaluacion.fecha ?? ''))
        .map((evaluacion, indice) => ({
          id: `${cursada.codigo}-${evaluacion.id ?? indice}`,
          codigo: cursada.codigo,
          materia: nombres.get(cursada.codigo) ?? cursada.codigo,
          tipo: evaluacion.tipo ?? '',
          nombre: evaluacion.nombre ?? '',
          periodo: evaluacion.periodo,
          fecha: evaluacion.fecha,
          posibles: evaluacion.posibles ?? 0,
          obtenidos: evaluacion.obtenidos ?? null,
          pendiente: esPendiente(evaluacion),
        })),
    )
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.materia.localeCompare(b.materia));
}

/** Días enteros que faltan para una fecha local; 0 es hoy y negativo es pasado. */
export function diasHasta(fecha, desde = new Date()) {
  if (!PATRON_FECHA.test(fecha ?? '')) return null;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const objetivo = new Date(anio, mes - 1, dia, 12);
  const base = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate(), 12);
  return Math.round((objetivo - base) / 86_400_000);
}

/** Evaluaciones pendientes que ya pasaron de fecha. */
export function eventosVencidos(eventos = [], desde = new Date()) {
  return eventos.filter((evento) => {
    const dias = diasHasta(evento.fecha, desde);
    return evento.pendiente && dias !== null && dias < 0;
  });
}

/** Próxima evaluación pendiente, o null si ya no queda ninguna por delante. */
export function proximoEventoPendiente(eventos = [], desde = new Date()) {
  return (
    eventos
      .filter((evento) => {
        const dias = diasHasta(evento.fecha, desde);
        return evento.pendiente && dias !== null && dias >= 0;
      })
      .sort((a, b) => a.fecha.localeCompare(b.fecha) || b.posibles - a.posibles)[0] ?? null
  );
}

/**
 * Pide prioridad a una evaluación: las vencidas mandan, y entre las próximas
 * pesan más los puntos en juego cuanto más cerca está la fecha.
 */
export function prioridadEvento(evento, desde = new Date()) {
  const dias = diasHasta(evento.fecha, desde);
  const urgencia = dias < 0 ? 10 + Math.abs(dias) : Math.max(1, dias + 1);
  return {
    ...evento,
    dias,
    vencida: dias !== null && dias < 0,
    prioridad: (evento.posibles ?? 0) / urgencia,
  };
}

/** Evaluaciones pendientes ordenadas por prioridad, para la agenda. */
export function eventosPrioritarios(eventos = [], desde = new Date(), limite = 5) {
  return eventos
    .filter((evento) => evento.pendiente)
    .map((evento) => prioridadEvento(evento, desde))
    .sort(
      (a, b) =>
        Number(b.vencida) - Number(a.vencida) ||
        b.prioridad - a.prioridad ||
        a.fecha.localeCompare(b.fecha),
    )
    .slice(0, limite);
}

/** Agrupa eventos por fecha, con las fechas en orden. */
export function agruparEventosPorFecha(eventos = []) {
  const fechas = [...new Set(eventos.map((evento) => evento.fecha))].sort();
  return fechas.map((fecha) => ({
    fecha,
    eventos: eventos.filter((evento) => evento.fecha === fecha),
  }));
}

/** Eventos desde hoy en adelante, hasta el límite indicado. */
export function proximosEventos(eventos = [], desde = new Date(), limite = 6) {
  const hoy = fechaISO(desde);
  return eventos.filter((evento) => evento.fecha >= hoy).slice(0, limite);
}

/**
 * Resumen de la semana en la que cae una fecha: clases semanales, eventos y
 * el lunes y domingo que la delimitan.
 */
export function resumenSemana(entradas = [], eventos = [], desde = new Date()) {
  const lunes = lunesDe(desde);
  const domingo = sumarDias(lunes, 6);
  const inicio = fechaISO(lunes);
  const fin = fechaISO(domingo);
  const eventosSemana = eventos.filter((evento) => evento.fecha >= inicio && evento.fecha <= fin);
  return {
    inicio,
    fin,
    clases: entradas.length,
    eventos: eventosSemana,
  };
}

/** Convierte minutos desde la medianoche en HH:MM. */
function minutosAHora(minutos) {
  const horas = String(Math.floor(minutos / 60)).padStart(2, '0');
  const resto = String(minutos % 60).padStart(2, '0');
  return `${horas}:${resto}`;
}

/** Próxima fecha con el día de la semana indicado, desde una fecha base. */
function proximaFecha(dia, desde) {
  let base;
  if (desde instanceof Date) {
    base = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate(), 12);
  } else if (PATRON_FECHA.test(desde ?? '')) {
    const [anio, mes, fecha] = desde.split('-').map(Number);
    base = new Date(anio, mes - 1, fecha, 12);
  } else {
    base = new Date(desde);
  }
  const diferencia = (Number(dia) - base.getDay() + 7) % 7;
  return sumarDias(base, diferencia);
}

/** Fecha local en formato ICS sin hora: AAAA-MM-DD pasa a AAAAMMDD. */
function fechaICSDeDia(fecha) {
  return fecha.replaceAll('-', '');
}

/** Fecha y hora en el formato local de ICS: AAAA-MM-DD se convierte en AAAAMMDD. */
function fechaICS(fecha, hora) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  const [horas, minutos] = hora.split(':');
  return `${anio}${mes}${dia}T${horas}${minutos}00`;
}

/** Escapa los caracteres especiales de un valor de texto ICS. */
function escaparICS(texto) {
  return String(texto ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

/** Identificador estable y legible para un bloque de clase. */
function uidDe(entrada) {
  return `${entrada.codigo}-${entrada.seccionId}-${entrada.dia}-${entrada.inicio.replace(':', '')}@cuatrimetro.local`;
}

/** Identificador estable para una evaluación en el calendario. */
function uidDeEvaluacion(evento) {
  return `eval-${evento.id}@cuatrimetro.local`;
}

/** Parte las líneas largas en tramos de 75 octetos, como pide el formato ICS. */
function plegarLineas(lineas) {
  const codificador = new TextEncoder();
  const decodificador = new TextDecoder();
  const salida = [];

  for (const linea of lineas) {
    const bytes = codificador.encode(linea);
    if (bytes.length <= 75) {
      salida.push(linea);
      continue;
    }

    let inicio = 0;
    let primera = true;
    while (inicio < bytes.length) {
      const limite = primera ? 75 : 74;
      let fin = Math.min(inicio + limite, bytes.length);
      // No cortar una secuencia UTF-8 por la mitad.
      while (fin > inicio && fin < bytes.length && (bytes[fin] & 0xc0) === 0x80) fin -= 1;
      const trozo = decodificador.decode(bytes.subarray(inicio, fin));
      salida.push(primera ? trozo : ` ${trozo}`);
      inicio = fin;
      primera = false;
    }
  }

  return salida;
}

/**
 * Genera un calendario ICS con una clase semanal recurrente por bloque y una
 * evaluación por cada evento con fecha. Las evaluaciones llevan un recordatorio
 * un día antes.
 * @param {Array<object>} entradas
 * @param {{ desde?: Date | string, semanas?: number, generado?: Date, eventos?: Array<object> }} [opciones]
 */
export function textoICS(
  entradas = [],
  { desde = new Date(), semanas = SEMANAS_POR_DEFECTO, generado = new Date(), eventos = [] } = {},
) {
  if (!Number.isInteger(semanas) || semanas <= 0) {
    throw new Error('Las semanas deben ser un número entero mayor que 0');
  }

  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cuatrimetro//Horario//ES',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Horario Cuatrímetro',
  ];

  for (const entrada of entradas) {
    const inicio = proximaFecha(entrada.dia, desde);
    const descripcion = [
      `Sección ${entrada.seccionId}`,
      entrada.profesor ? `Profesor: ${entrada.profesor}` : '',
      entrada.modalidad ? `Modalidad: ${etiquetaModalidad(entrada.modalidad)}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    lineas.push(
      'BEGIN:VEVENT',
      `UID:${uidDe(entrada)}`,
      `DTSTAMP:${fechaICS(generado, '00:00')}`,
      `DTSTART:${fechaICS(inicio, entrada.inicio)}`,
      `DTEND:${fechaICS(inicio, entrada.fin)}`,
      `RRULE:FREQ=WEEKLY;COUNT=${semanas}`,
      `SUMMARY:${escaparICS(entrada.materia)}`,
      `LOCATION:${escaparICS(entrada.aula)}`,
      `DESCRIPTION:${escaparICS(descripcion)}`,
      'END:VEVENT',
    );
  }

  for (const evento of eventos) {
    if (!PATRON_FECHA.test(evento.fecha ?? '')) continue;
    const [anio, mes, dia] = evento.fecha.split('-').map(Number);
    const fin = fechaISO(sumarDias(new Date(anio, mes - 1, dia, 12), 1));
    const estado = evento.pendiente
      ? 'Pendiente'
      : `Resultado: ${evento.obtenidos} / ${evento.posibles}`;
    const descripcion = [
      `${evento.materia} · ${evento.nombre}`,
      `Periodo ${evento.periodo}`,
      `Puntos en juego: ${evento.posibles}`,
      estado,
    ]
      .filter(Boolean)
      .join('\n');

    lineas.push(
      'BEGIN:VEVENT',
      `UID:${uidDeEvaluacion(evento)}`,
      `DTSTAMP:${fechaICS(generado, '00:00')}`,
      `DTSTART;VALUE=DATE:${fechaICSDeDia(evento.fecha)}`,
      `DTEND;VALUE=DATE:${fechaICSDeDia(fin)}`,
      `SUMMARY:${escaparICS(`${evento.materia} · ${evento.nombre}`)}`,
      `DESCRIPTION:${escaparICS(descripcion)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escaparICS(`Recordatorio: ${evento.materia} · ${evento.nombre}`)}`,
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lineas.push('END:VCALENDAR');
  return `${plegarLineas(lineas).join('\r\n')}\r\n`;
}

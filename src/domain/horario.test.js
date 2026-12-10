import { describe, it, expect } from 'vitest';
import {
  agruparEventosPorFecha,
  construirSeccion,
  cursadasSinNotas,
  detectarChoques,
  diasHasta,
  entradasHorario,
  entradasPorDia,
  etiquetaDia,
  etiquetaModalidad,
  eventosEvaluaciones,
  eventosPrioritarios,
  eventosVencidos,
  formularioSeccionInicial,
  parsearHorarioPegado,
  proximoEventoPendiente,
  proximosEventos,
  resumenSemana,
  seccionElegida,
  textoICS,
  validarSeccion,
} from './horario.js';

const seccion = {
  id: 's1',
  profesor: 'Ada',
  modalidad: 'presencial',
  aula: 'A-101',
  horarios: [
    { dia: 1, inicio: '08:00', fin: '09:30' },
    { dia: 3, inicio: '10:00', fin: '12:00' },
  ],
};

const cursada = {
  codigo: 'TDS-002',
  estado: 'en curso',
  seccionElegida: 's1',
  secciones: [seccion],
};

const materias = [{ codigo: 'TDS-002', nombre: 'Programación' }];

describe('etiquetas y formularios de horario', () => {
  it('nombra los días y las modalidades conocidas', () => {
    expect(etiquetaDia(1)).toBe('Lunes');
    expect(etiquetaDia(0)).toBe('Domingo');
    expect(etiquetaDia(9)).toBe('');
    expect(etiquetaModalidad('virtual')).toBe('Virtual');
    expect(etiquetaModalidad('otra')).toBe('');
  });

  it('crea un formulario vacío o copia una sección existente', () => {
    expect(formularioSeccionInicial()).toEqual({
      profesor: '',
      modalidad: '',
      aula: '',
      horarios: [{ dia: '', inicio: '', fin: '' }],
    });
    const formulario = formularioSeccionInicial(seccion);
    expect(formulario.horarios[0]).toEqual({ dia: '1', inicio: '08:00', fin: '09:30' });
    expect(formulario.profesor).toBe('Ada');
  });
});

describe('parsearHorarioPegado', () => {
  it('lee días con acentos, horas sin cero inicial y separadores variados', () => {
    const resultado = parsearHorarioPegado(
      'Lunes 8:00 - 9:30\nMIÉRCOLES de 10:00 a 11:30\nViernes 13:05 hasta 14:00',
    );

    expect(resultado.valido).toBe(true);
    expect(resultado.errores).toEqual([]);
    expect(resultado.bloques).toEqual([
      { dia: 1, inicio: '08:00', fin: '09:30' },
      { dia: 3, inicio: '10:00', fin: '11:30' },
      { dia: 5, inicio: '13:05', fin: '14:00' },
    ]);
  });

  it('acepta abreviaturas y varios bloques en la misma línea', () => {
    const resultado = parsearHorarioPegado('Sáb 08:00-09:00, 10:00-11:00');

    expect(resultado.valido).toBe(true);
    expect(resultado.bloques).toEqual([
      { dia: 6, inicio: '08:00', fin: '09:00' },
      { dia: 6, inicio: '10:00', fin: '11:00' },
    ]);
  });

  it('explica qué línea no pudo leer', () => {
    const resultado = parsearHorarioPegado(
      'Lunes 09:00-08:00\nFoo 10:00-11:00\nMartes sin hora\nLunes y martes 08:00-09:00',
    );

    expect(resultado.valido).toBe(false);
    expect(resultado.bloques).toEqual([]);
    expect(resultado.errores).toHaveLength(4);
    expect(resultado.errores[0]).toMatch(/Línea 1: la hora de fin/);
    expect(resultado.errores[1]).toMatch(/Línea 2: no reconozco el día/);
    expect(resultado.errores[2]).toMatch(/Línea 3: no reconozco una hora/);
    expect(resultado.errores[3]).toMatch(/Línea 4: escribe un solo día/);
  });

  it('pide al menos una línea', () => {
    const resultado = parsearHorarioPegado('   \n  ');

    expect(resultado.valido).toBe(false);
    expect(resultado.errores[0]).toMatch(/Pega al menos una línea/);
  });
});

describe('validarSeccion', () => {
  it('acepta una sección completa', () => {
    const resultado = validarSeccion({
      profesor: 'Ada',
      modalidad: 'presencial',
      aula: 'A-101',
      horarios: [{ dia: '1', inicio: '08:00', fin: '09:30' }],
    });
    expect(resultado).toEqual({ valida: true, errores: {} });
  });

  it('señala modalidad, lista vacía y horas inválidas', () => {
    const sinModalidad = validarSeccion({ horarios: [] });
    expect(sinModalidad.errores.modalidad).toMatch(/modalidad/);
    expect(sinModalidad.errores.horarios).toMatch(/al menos un bloque/);

    const invalido = validarSeccion({
      modalidad: 'virtual',
      horarios: [
        { dia: '8', inicio: '25:00', fin: '08:00' },
        { dia: '1', inicio: '09:00', fin: '08:00' },
      ],
    });
    expect(invalido.errores['horarios.0.dia']).toMatch(/día/);
    expect(invalido.errores['horarios.0.inicio']).toMatch(/inicio/);
    expect(invalido.errores['horarios.1.fin']).toMatch(/posterior/);
  });
});

describe('construirSeccion', () => {
  it('limpia los textos y convierte el día en número', () => {
    const construida = construirSeccion(
      {
        profesor: '  Ada  ',
        modalidad: 'virtual',
        aula: '  B-2 ',
        horarios: [{ dia: '4', inicio: '07:00', fin: '08:00' }],
      },
      's9',
    );
    expect(construida).toEqual({
      id: 's9',
      profesor: 'Ada',
      modalidad: 'virtual',
      aula: 'B-2',
      horarios: [{ dia: 4, inicio: '07:00', fin: '08:00' }],
    });
  });
});

describe('secciones y choques', () => {
  it('encuentra la sección elegida y produce las entradas con el nombre de la materia', () => {
    expect(seccionElegida(cursada)).toBe(seccion);
    expect(
      entradasHorario([cursada, { ...cursada, codigo: 'MAT-001', seccionElegida: null }], materias),
    ).toEqual([
      expect.objectContaining({
        codigo: 'TDS-002',
        materia: 'Programación',
        dia: 1,
        inicio: '08:00',
        fin: '09:30',
      }),
      expect.objectContaining({ codigo: 'TDS-002', dia: 3 }),
    ]);
  });

  it('detecta choques solo cuando los bloques se solapan', () => {
    const entradas = entradasHorario(
      [
        cursada,
        {
          codigo: 'MAT-001',
          seccionElegida: 'm1',
          secciones: [
            {
              id: 'm1',
              modalidad: 'virtual',
              aula: '',
              profesor: '',
              horarios: [
                { dia: 1, inicio: '09:00', fin: '10:00' },
                { dia: 2, inicio: '08:00', fin: '10:00' },
              ],
            },
          ],
        },
      ],
      [...materias, { codigo: 'MAT-001', nombre: 'Matemática' }],
    );

    const choques = detectarChoques(entradas);
    expect(choques).toHaveLength(1);
    expect(choques[0]).toMatchObject({ dia: 1, inicio: '09:00', fin: '09:30' });
    expect(choques[0].a.materia).toBe('Programación');
    expect(choques[0].b.materia).toBe('Matemática');
  });

  it('no marca como choque dos clases que solo se tocan', () => {
    const base = {
      id: 'a',
      codigo: 'A',
      materia: 'A',
      seccionId: 'a',
      dia: 1,
      inicio: '08:00',
      fin: '09:00',
    };
    expect(
      detectarChoques([
        base,
        {
          ...base,
          id: 'b',
          codigo: 'B',
          materia: 'B',
          seccionId: 'b',
          inicio: '09:00',
          fin: '10:00',
        },
      ]),
    ).toEqual([]);
  });

  it('agrupa las entradas por los siete días de la semana', () => {
    const grupos = entradasPorDia([
      { dia: 3, inicio: '10:00', fin: '11:00' },
      { dia: 1, inicio: '09:00', fin: '10:00' },
      { dia: 1, inicio: '08:00', fin: '09:00' },
    ]);
    expect(grupos).toHaveLength(7);
    expect(grupos[0].etiqueta).toBe('Lunes');
    expect(grupos[0].entradas.map((entrada) => entrada.inicio)).toEqual(['08:00', '09:00']);
    expect(grupos[2].entradas).toHaveLength(1);
  });
});

describe('calendario de evaluaciones', () => {
  const evaluaciones = [
    { id: 'e1', periodo: 1, tipo: 'parcial', nombre: 'Parcial 1', fecha: '2026-09-15' },
    { id: 'e2', periodo: 1, tipo: 'práctico', nombre: 'Sin fecha', fecha: null },
    { id: 'e3', periodo: 2, tipo: 'proyecto', nombre: 'Proyecto', fecha: '2026-10-01' },
  ];

  it('toma solo las evaluaciones con fecha y las ordena', () => {
    const eventos = eventosEvaluaciones([{ ...cursada, evaluaciones }], materias);
    expect(eventos.map((evento) => evento.fecha)).toEqual(['2026-09-15', '2026-10-01']);
    expect(eventos[0]).toMatchObject({ materia: 'Programación', nombre: 'Parcial 1' });
  });

  it('agrupa por fecha y limita los próximos eventos', () => {
    const eventos = eventosEvaluaciones(
      [
        { ...cursada, evaluaciones },
        { ...cursada, codigo: 'MAT-001', evaluaciones: [evaluaciones[0]] },
      ],
      materias,
    );
    const grupos = agruparEventosPorFecha(eventos);
    expect(grupos).toHaveLength(2);
    expect(grupos[0].eventos).toHaveLength(2);
    expect(proximosEventos(eventos, new Date(2026, 8, 20), 1)).toHaveLength(1);
  });

  it('resume la semana del lunes al domingo', () => {
    const entradas = entradasHorario([cursada], materias);
    const eventos = eventosEvaluaciones([{ ...cursada, evaluaciones }], materias);
    const resumen = resumenSemana(entradas, eventos, new Date(2026, 8, 16, 12));
    expect(resumen).toMatchObject({
      inicio: '2026-09-14',
      fin: '2026-09-20',
      clases: 2,
    });
    expect(resumen.eventos).toHaveLength(1);
    expect(resumen.eventos[0].nombre).toBe('Parcial 1');
  });

  it('marca las evaluaciones pendientes y calcula la cuenta regresiva', () => {
    const eventos = eventosEvaluaciones(
      [
        {
          ...cursada,
          evaluaciones: [
            {
              id: 'e1',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Pendiente',
              fecha: '2026-09-15',
              posibles: 30,
              obtenidos: null,
            },
            {
              id: 'e2',
              periodo: 1,
              tipo: 'práctico',
              nombre: 'Hecha',
              fecha: '2026-09-16',
              posibles: 10,
              obtenidos: 10,
            },
          ],
        },
      ],
      materias,
    );
    expect(eventos[0]).toMatchObject({ pendiente: true, posibles: 30, obtenidos: null });
    expect(eventos[1]).toMatchObject({ pendiente: false, obtenidos: 10 });
    expect(diasHasta('2026-09-15', new Date(2026, 8, 12, 18))).toBe(3);
    expect(diasHasta('2026-09-12', new Date(2026, 8, 12, 18))).toBe(0);
    expect(diasHasta('2026-09-10', new Date(2026, 8, 12, 18))).toBe(-2);
  });

  it('encuentra la próxima pendiente y las que ya vencieron', () => {
    const eventos = eventosEvaluaciones(
      [
        {
          ...cursada,
          evaluaciones: [
            {
              id: 'e1',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Vencida',
              fecha: '2026-09-10',
              posibles: 20,
              obtenidos: null,
            },
            {
              id: 'e2',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Próxima',
              fecha: '2026-09-16',
              posibles: 30,
              obtenidos: null,
            },
            {
              id: 'e3',
              periodo: 1,
              tipo: 'práctico',
              nombre: 'Hecha',
              fecha: '2026-09-14',
              posibles: 10,
              obtenidos: 9,
            },
          ],
        },
      ],
      materias,
    );
    const hoy = new Date(2026, 8, 12, 18);
    expect(proximoEventoPendiente(eventos, hoy)).toMatchObject({ nombre: 'Próxima' });
    expect(eventosVencidos(eventos, hoy).map((evento) => evento.nombre)).toEqual(['Vencida']);
  });

  it('prioriza vencidas y evaluaciones con más puntos en juego', () => {
    const eventos = eventosEvaluaciones(
      [
        {
          ...cursada,
          evaluaciones: [
            {
              id: 'e1',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Poco',
              fecha: '2026-09-14',
              posibles: 10,
              obtenidos: null,
            },
            {
              id: 'e2',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Mucho',
              fecha: '2026-09-15',
              posibles: 40,
              obtenidos: null,
            },
            {
              id: 'e3',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Vencida',
              fecha: '2026-09-10',
              posibles: 20,
              obtenidos: null,
            },
          ],
        },
      ],
      materias,
    );
    const prioridades = eventosPrioritarios(eventos, new Date(2026, 8, 12, 18));
    expect(prioridades.map((evento) => evento.nombre)).toEqual(['Vencida', 'Mucho', 'Poco']);
    expect(prioridades[0].vencida).toBe(true);
  });
});

describe('notas sin registrar', () => {
  it('encuentra las materias en curso sin evaluaciones', () => {
    const sinNotas = cursadasSinNotas([
      { codigo: 'TDS-001', estado: 'en curso', evaluaciones: [] },
      { codigo: 'TDS-002', estado: 'en curso', notaFinal: null, evaluaciones: [] },
      {
        codigo: 'TDS-003',
        estado: 'en curso',
        notaFinal: null,
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 20, obtenidos: 18 }],
      },
      { codigo: 'TDS-004', estado: 'aprobada', notaFinal: 95, evaluaciones: [] },
    ]);

    expect(sinNotas.map((cursada) => cursada.codigo)).toEqual(['TDS-001', 'TDS-002']);
  });

  it('no incluye una materia en curso que ya tiene puntos registrados', () => {
    const sinNotas = cursadasSinNotas([
      {
        codigo: 'TDS-001',
        estado: 'en curso',
        evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 20, obtenidos: 0 }],
      },
    ]);

    expect(sinNotas).toEqual([]);
  });
});

describe('textoICS', () => {
  it('genera una clase semanal por bloque con la fecha del próximo día', () => {
    const entradas = entradasHorario([cursada], materias);
    const texto = textoICS(entradas, {
      desde: '2026-01-01',
      semanas: 4,
      generado: new Date(2026, 0, 1, 12),
    });

    expect(texto).toContain('BEGIN:VCALENDAR');
    expect(texto).toContain('DTSTART:20260105T080000');
    expect(texto).toContain('DTEND:20260105T093000');
    expect(texto).toContain('DTSTART:20260107T100000');
    expect(texto).toContain('RRULE:FREQ=WEEKLY;COUNT=4');
    expect(texto).toContain('SUMMARY:Programación');
    expect(texto).toContain('LOCATION:A-101');
    expect(texto.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('escapa comas y punto y coma en los textos', () => {
    const texto = textoICS(
      [
        {
          codigo: 'TDS-001',
          materia: 'Redes, protocolos; seguridad',
          seccionId: 's1',
          modalidad: 'virtual',
          aula: 'Zoom, sala 2',
          profesor: 'Ada',
          dia: 2,
          inicio: '08:00',
          fin: '09:00',
        },
      ],
      { desde: '2026-01-01', generado: new Date(2026, 0, 1, 12) },
    );
    expect(texto).toContain('SUMMARY:Redes\\, protocolos\\; seguridad');
    expect(texto).toContain('LOCATION:Zoom\\, sala 2');
  });

  it('pliega las líneas largas sin pasar de 75 octetos', () => {
    const texto = textoICS(
      [
        {
          codigo: 'TDS-001',
          materia: `Materia ${'muy larga '.repeat(20)}`,
          seccionId: 's1',
          modalidad: 'virtual',
          aula: '',
          profesor: '',
          dia: 2,
          inicio: '08:00',
          fin: '09:00',
        },
      ],
      { desde: '2026-01-01', generado: new Date(2026, 0, 1, 12) },
    );
    const lineas = texto.split('\r\n').filter(Boolean);
    expect(
      Math.max(...lineas.map((linea) => new TextEncoder().encode(linea).length)),
    ).toBeLessThanOrEqual(75);
    expect(texto).toContain('\r\n ');
  });

  it('incluye las evaluaciones con fecha y un recordatorio un día antes', () => {
    const eventos = eventosEvaluaciones(
      [
        {
          ...cursada,
          evaluaciones: [
            {
              id: 'e1',
              periodo: 1,
              tipo: 'parcial',
              nombre: 'Parcial 1',
              fecha: '2026-09-15',
              posibles: 30,
              obtenidos: null,
            },
          ],
        },
      ],
      materias,
    );
    const texto = textoICS([], {
      eventos,
      generado: new Date(2026, 0, 1, 12),
    });

    expect(texto).toContain('UID:eval-TDS-002-e1@cuatrimetro.local');
    expect(texto).toContain('DTSTART;VALUE=DATE:20260915');
    expect(texto).toContain('DTEND;VALUE=DATE:20260916');
    expect(texto).toContain('SUMMARY:Programación · Parcial 1');
    expect(texto).toContain('BEGIN:VALARM');
    expect(texto).toContain('TRIGGER:-P1D');
    expect(texto.replaceAll('\r\n ', '')).toContain('Pendiente');
  });

  it('rechaza una cantidad de semanas inválida', () => {
    expect(() => textoICS([], { semanas: 0 })).toThrow(/semanas/);
  });
});

// @vitest-environment jsdom
import { StrictMode } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { NOMBRE_ARCHIVO } from '../../storage/archivos.js';
import { CLAVE } from '../../storage/almacen.js';
import { crearExpedienteVacio, serializar } from '../../storage/expediente.js';
import { Pensum } from './Pensum.jsx';

beforeAll(() => {
  // jsdom no trae <dialog>.showModal; lo imitamos, incluso el error si ya estaba abierto.
  HTMLDialogElement.prototype.showModal = function showModal() {
    if (this.open) throw new DOMException('ya abierto', 'InvalidStateError');
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
});
afterEach(cleanup);

function almacenFalso() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
  };
}

function montar(almacen = almacenFalso()) {
  render(
    <StrictMode>
      <ExpedienteProvider almacen={almacen}>
        <Pensum />
      </ExpedienteProvider>
    </StrictMode>,
  );
  return { almacen, usuario: userEvent.setup() };
}

const abrir = (usuario, nombre) => usuario.click(screen.getByRole('button', { name: nombre }));

const abrirVista = async (usuario, nombre, vista) => {
  await abrir(usuario, nombre);
  await usuario.click(screen.getByRole('button', { name: vista }));
};

const pestana = (numero) =>
  screen.getByRole('tab', { name: new RegExp(`^Cuatrimestre ${numero}:`) });

const elegirCuatrimestre = (usuario, numero) => usuario.click(pestana(numero));

const pestanaActiva = () => screen.getByRole('tab', { selected: true }).getAttribute('aria-label');

describe('la franja de cuatrimestres', () => {
  it('abre en el primero con pendientes y muestra solo ese panel', () => {
    montar();

    expect(pestanaActiva()).toMatch(/^Cuatrimestre 1:/);
    expect(screen.getByRole('heading', { name: 'Cuatrimestre 1' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Cuatrimestre 2' })).toBeNull();

    // Solo la franja tiene las 7 pestañas; el panel muestra un cuatrimestre.
    expect(screen.getAllByRole('tab')).toHaveLength(7);
    expect(screen.getAllByRole('heading', { name: /Cuatrimestre \d/ })).toHaveLength(1);
  });

  it('elige solo el cuatrimestre que tiene materias en curso', () => {
    const almacen = almacenFalso();
    almacen.setItem(
      CLAVE,
      serializar({
        ...crearExpedienteVacio(),
        materiasCursadas: [
          {
            codigo: 'TDS-003',
            estado: 'en curso',
            notaFinal: null,
            cuatrimestreCursado: '2026-3',
            dificultad: null,
          },
        ],
      }),
    );
    montar(almacen);

    expect(pestanaActiva()).toMatch(/^Cuatrimestre 3:/);
    expect(screen.getByRole('heading', { name: 'Cuatrimestre 3' })).toBeTruthy();
  });

  it('cambia el panel al pulsar una chip y resume su avance', async () => {
    const { usuario } = montar();

    await elegirCuatrimestre(usuario, 3);

    expect(screen.getByRole('heading', { name: 'Cuatrimestre 3' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Cuatrimestre 1' })).toBeNull();
    expect(pestanaActiva()).toMatch(/^Cuatrimestre 3:/);

    const primera = pestana(1);
    expect(primera.getAttribute('aria-label')).toMatch('0 de 24 créditos aprobados');
    expect(primera.getAttribute('aria-label')).toMatch('Pendiente');
  });

  it('se mueve con las flechas del teclado y vuelve al inicio y al final', async () => {
    const { usuario } = montar();

    pestana(1).focus();
    await usuario.keyboard('{ArrowRight}');
    expect(pestanaActiva()).toMatch(/^Cuatrimestre 2:/);
    expect(screen.getByRole('heading', { name: 'Cuatrimestre 2' })).toBeTruthy();

    await usuario.keyboard('{ArrowLeft}');
    expect(pestanaActiva()).toMatch(/^Cuatrimestre 1:/);

    await usuario.keyboard('{End}');
    expect(pestanaActiva()).toMatch(/^Cuatrimestre 7:/);

    await usuario.keyboard('{Home}');
    expect(pestanaActiva()).toMatch(/^Cuatrimestre 1:/);
  });
});

describe('marcar una materia desde la pantalla del pensum', () => {
  it('abre el panel, valida, guarda, persiste y se puede quitar', async () => {
    const { almacen, usuario } = montar();
    const nombre = 'Introducción a la elaboración de Algoritmos';

    await abrir(usuario, nombre);
    const panel = screen.getByRole('dialog');
    expect(within(panel).getByRole('heading', { name: nombre })).toBeTruthy();

    // Guardar vacío muestra errores y no cierra
    await usuario.click(within(panel).getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Elige el estado de la materia')).toBeTruthy();
    expect(screen.getByText('Elige el cuatrimestre en que la cursaste')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeTruthy();

    // Aprobada con 65 no cuadra
    await usuario.selectOptions(screen.getByLabelText('Estado'), 'aprobada');
    await usuario.type(screen.getByLabelText('Nota final (0 a 100)'), '65');
    await usuario.selectOptions(screen.getByLabelText('Cuatrimestre en que la cursaste'), '2026-1');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByText('Una materia aprobada necesita 70 o más')).toBeTruthy();

    // Corregida a 98
    const nota = screen.getByLabelText('Nota final (0 a 100)');
    await usuario.clear(nota);
    await usuario.type(nota, '98');
    expect(screen.getByText('Letra A · 4.0 puntos')).toBeTruthy();
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Nota: 98 · A · Ene–Abr 2026')).toBeTruthy();
    const guardado = JSON.parse(almacen.getItem(CLAVE));
    expect(guardado.materiasCursadas).toEqual([
      {
        codigo: 'TDS-001',
        estado: 'aprobada',
        notaFinal: 98,
        cuatrimestreCursado: '2026-1',
        dificultad: null,
      },
    ]);

    // Reabrir trae los datos y permite quitar
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await abrir(usuario, nombre);
    expect(screen.getByLabelText('Estado').value).toBe('aprobada');
    expect(screen.getByLabelText('Nota final (0 a 100)').value).toBe('98');
    await usuario.click(screen.getByRole('button', { name: 'Quitar del expediente' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText(/Nota: 98/)).toBeNull();
    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas).toEqual([]);
  });

  it('una materia en curso no pide nota y se cierra con Cancelar sin guardar', async () => {
    const { almacen, usuario } = montar();
    // Programación I es del cuatrimestre 3: hay que elegirlo en la franja.
    await elegirCuatrimestre(usuario, 3);
    await abrir(usuario, 'Programación I');
    await usuario.selectOptions(screen.getByLabelText('Estado'), 'en curso');
    expect(screen.queryByLabelText('Nota final (0 a 100)')).toBeNull();
    await usuario.selectOptions(screen.getByLabelText('Cuatrimestre en que la cursaste'), '2026-3');
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(almacen.getItem(CLAVE)).toBeNull();

    await abrir(usuario, 'Programación I');
    await usuario.selectOptions(screen.getByLabelText('Estado'), 'en curso');
    await usuario.selectOptions(screen.getByLabelText('Cuatrimestre en que la cursaste'), '2026-3');
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas[0]).toMatchObject({
      codigo: 'TDS-003',
      estado: 'en curso',
      notaFinal: null,
    });
  });
});

describe('registrar las notas por periodo', () => {
  /** Un expediente con una materia ya marcada en curso y sin evaluaciones. */
  function montarConCursada() {
    const almacen = almacenFalso();
    almacen.setItem(
      CLAVE,
      serializar({
        ...crearExpedienteVacio(),
        materiasCursadas: [
          {
            codigo: 'TDS-001',
            estado: 'en curso',
            notaFinal: null,
            cuatrimestreCursado: '2026-1',
            dificultad: null,
            plantilla: null,
            evaluaciones: [],
          },
        ],
      }),
    );
    return montar(almacen);
  }

  it('cambia entre Estado, Notas y Puntuación con su ayuda de guardado', async () => {
    const { usuario } = montarConCursada();

    await abrir(usuario, 'Introducción a la elaboración de Algoritmos');
    const panel = screen.getByRole('dialog');
    const cabecera = panel.querySelector('header');

    expect(within(cabecera).getByText('En curso')).toBeTruthy();
    expect(within(cabecera).getByText('Nota: —')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Estado' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(
      screen.getByText('Elige el estado y pulsa Guardar para aplicar los cambios.'),
    ).toBeTruthy();

    await usuario.click(screen.getByRole('button', { name: 'Notas' }));
    expect(screen.getByText('Las evaluaciones se guardan al instante.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Notas' }).getAttribute('aria-pressed')).toBe('true');

    await usuario.click(screen.getByRole('button', { name: 'Puntuación' }));
    expect(screen.getByText('Ajusta la plantilla y pulsa Guardar puntuación.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Puntuación' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('registra un parcial de 20 de 30 y muestra el techo y lo que queda', async () => {
    const { almacen, usuario } = montarConCursada();

    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    expect(screen.getByRole('heading', { name: 'Notas por periodo' })).toBeTruthy();
    expect(screen.getByText(/Asegurados 0 de 100/)).toBeTruthy();

    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    expect(screen.getByLabelText('Nombre de la evaluación').value).toBe('Parcial 1');
    await usuario.type(screen.getByLabelText('Vale (puntos)'), '30');
    await usuario.type(screen.getByLabelText('Sacaste (puntos)'), '20');
    await usuario.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    expect(screen.getByText(/Asegurados 20 de 100/)).toBeTruthy();
    expect(screen.getByText(/quedan 70/)).toBeTruthy();
    expect(screen.getByText(/techo 90/)).toBeTruthy();
    expect(screen.getByText('Parcial 1')).toBeTruthy();
    expect(screen.getByText('20 / 30')).toBeTruthy();

    const guardado = JSON.parse(almacen.getItem(CLAVE));
    expect(guardado.materiasCursadas[0].evaluaciones).toEqual([
      expect.objectContaining({
        periodo: 1,
        tipo: 'parcial',
        nombre: 'Parcial 1',
        posibles: 30,
        obtenidos: 20,
      }),
    ]);
  });

  it('valida la evaluación antes de guardarla y cambia de periodo', async () => {
    const { usuario } = montarConCursada();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');

    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));
    expect(screen.getByText('¿Qué evaluación es?')).toBeTruthy();
    expect(screen.getByText('Resultado')).toBeTruthy();

    await usuario.click(screen.getByRole('button', { name: 'Guardar evaluación' }));
    expect(screen.getByText('Elige el tipo de evaluación')).toBeTruthy();

    await usuario.click(screen.getByRole('button', { name: 'Cancelar evaluación' }));
    expect(screen.queryByLabelText('Tipo de evaluación')).toBeNull();

    await usuario.click(screen.getByRole('button', { name: 'Periodo 2' }));
    expect(screen.getByText('Sin evaluaciones en este periodo.')).toBeTruthy();
  });

  it('quita una evaluación registrada', async () => {
    const { almacen, usuario } = montarConCursada();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    expect(screen.getByLabelText('Nombre de la evaluación').value).toBe('Parcial 1');
    await usuario.type(screen.getByLabelText('Vale (puntos)'), '30');
    await usuario.type(screen.getByLabelText('Sacaste (puntos)'), '20');
    await usuario.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    await usuario.click(screen.getByRole('button', { name: 'Quitar Parcial 1' }));

    expect(screen.getByText('Sin evaluaciones en este periodo.')).toBeTruthy();
    expect(screen.getByText(/Asegurados 0 de 100/)).toBeTruthy();
    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas[0].evaluaciones).toEqual([]);
  });

  it('sugiere el nombre de la evaluación según el tipo y respeta lo que escribas', async () => {
    const { usuario } = montarConCursada();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));

    const nombre = screen.getByLabelText('Nombre de la evaluación');
    expect(nombre.placeholder).toMatch(/Parcial 1/);

    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    expect(nombre.value).toBe('Parcial 1');

    // Mientras no lo hayas escrito tú, la sugerencia sigue al tipo.
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'práctica');
    expect(nombre.value).toBe('Práctica 1');

    // Lo que escribes no se pisa.
    await usuario.clear(nombre);
    await usuario.type(nombre, 'Quiz sorpresa');
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    expect(nombre.value).toBe('Quiz sorpresa');
  });

  it('numera la siguiente evaluación del mismo tipo', async () => {
    const { usuario } = montarConCursada();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    await usuario.type(screen.getByLabelText('Vale (puntos)'), '10');
    await usuario.type(screen.getByLabelText('Sacaste (puntos)'), '8');
    await usuario.click(screen.getByRole('button', { name: 'Guardar evaluación' }));

    await usuario.click(screen.getByRole('button', { name: 'Agregar evaluación' }));
    await usuario.selectOptions(screen.getByLabelText('Tipo de evaluación'), 'parcial');
    expect(screen.getByLabelText('Nombre de la evaluación').value).toBe('Parcial 2');
  });

  it('guarda una plantilla que sume 100 y rechaza la que no', async () => {
    const { almacen, usuario } = montarConCursada();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Puntuación');

    expect(screen.getByText('Suma: 100 / 100')).toBeTruthy();

    const parciales = screen.getByLabelText('Parciales');
    await usuario.clear(parciales);
    await usuario.type(parciales, '20');
    expect(screen.getByText('Suma: 90 / 100')).toBeTruthy();
    await usuario.click(screen.getByRole('button', { name: 'Guardar puntuación' }));
    expect(screen.getByRole('alert').textContent).toMatch('sumar 100');

    const final = screen.getByLabelText('Final o proyecto');
    await usuario.clear(final);
    await usuario.type(final, '40');
    expect(screen.getByText('Suma: 100 / 100')).toBeTruthy();
    await usuario.click(screen.getByRole('button', { name: 'Guardar puntuación' }));

    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas[0].plantilla).toEqual({
      parciales: 20,
      final: 40,
      otros: 40,
    });
  });
});

describe('semáforo y piso personal', () => {
  const EVALUACION_20_DE_30 = {
    id: 'e1',
    periodo: 1,
    tipo: 'parcial',
    nombre: 'Parcial 1',
    posibles: 30,
    obtenidos: 20,
    fecha: null,
  };

  /** Un expediente con TDS-001 en curso y un parcial de 20 de 30. */
  function montarConEvaluaciones(umbrales = {}) {
    const base = crearExpedienteVacio();
    const almacen = almacenFalso();
    almacen.setItem(
      CLAVE,
      serializar({
        ...base,
        materiasCursadas: [
          {
            codigo: 'TDS-001',
            estado: 'en curso',
            notaFinal: null,
            cuatrimestreCursado: '2026-1',
            dificultad: null,
            plantilla: null,
            evaluaciones: [EVALUACION_20_DE_30],
          },
        ],
        configuracion: {
          ...base.configuracion,
          umbrales: { ...base.configuracion.umbrales, ...umbrales },
        },
      }),
    );
    return montar(almacen);
  }

  it('muestra el semáforo, el techo y lo que falta para cada objetivo', async () => {
    const { usuario } = montarConEvaluaciones();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    expect(within(panel).getByText('Reprobando')).toBeTruthy();
    expect(within(panel).getByText('Nota actual: 66.7')).toBeTruthy();
    expect(within(panel).getByText('Estás bajo tu piso personal de 80')).toBeTruthy();
    expect(within(panel).getByText('necesitas 70')).toBeTruthy();
    expect(within(panel).getByText('necesitas 60')).toBeTruthy();
    expect(within(panel).getByText('necesitas 50')).toBeTruthy();

    // La tarjeta, detrás del panel, resume lo mismo.
    expect(screen.getByText('Techo 90')).toBeTruthy();
    expect(screen.getByText('Bajo tu piso de 80')).toBeTruthy();
    expect(screen.getByText('A 70')).toBeTruthy();
    expect(screen.getByText('B 60')).toBeTruthy();
    expect(screen.getByText('C 50')).toBeTruthy();
  });

  it('respeta los objetivos configurados', async () => {
    const { usuario } = montarConEvaluaciones({ objetivos: { a: 85, b: 80, c: 75 } });
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    expect(within(panel).getByText('necesitas 65')).toBeTruthy();
    expect(within(panel).getByText('necesitas 60')).toBeTruthy();
    expect(within(panel).getByText('necesitas 55')).toBeTruthy();
  });

  it('modo examen: dice cuánto sacar en el próximo examen para cada objetivo', async () => {
    const { usuario } = montarConEvaluaciones();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    // Con 20 de 30 quedan 70 puntos: A necesita 70, B 60 y C 50.
    expect(within(panel).getByText('Modo examen')).toBeTruthy();
    await usuario.type(within(panel).getByLabelText('Puntos del próximo examen'), '10');

    expect(within(panel).getByText('saca 10 de 10 (100% de lo que queda)')).toBeTruthy();
    expect(within(panel).getByText('saca 8.6 de 10 (86% de lo que queda)')).toBeTruthy();
    expect(within(panel).getByText('saca 7.1 de 10 (71% de lo que queda)')).toBeTruthy();
  });

  it('modo examen: avisa si el examen vale más de lo que queda', async () => {
    const { usuario } = montarConEvaluaciones();
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    await usuario.type(within(panel).getByLabelText('Puntos del próximo examen'), '80');
    expect(within(panel).getByRole('alert').textContent).toMatch('entre 0 y 70 puntos');
    expect(within(panel).queryByRole('list', { name: 'Lo que necesitas en el examen' })).toBeNull();
  });

  it('modo examen: dice cuando un objetivo no alcanza', async () => {
    const { usuario } = montarConEvaluaciones({ objetivos: { a: 95, b: 80, c: 70 } });
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    await usuario.type(within(panel).getByLabelText('Puntos del próximo examen'), '10');
    const resultados = within(panel).getByRole('list', { name: 'Lo que necesitas en el examen' });
    expect(within(resultados).getByText('no alcanza')).toBeTruthy();
  });

  it('se puede desactivar el aviso del piso sin quitar el semáforo', async () => {
    const { usuario } = montarConEvaluaciones({ avisarPiso: false });
    await abrirVista(usuario, 'Introducción a la elaboración de Algoritmos', 'Notas');
    const panel = screen.getByRole('dialog');

    expect(within(panel).getByText('Reprobando')).toBeTruthy();
    expect(within(panel).queryByText(/piso personal/)).toBeNull();
    expect(screen.queryByText(/Bajo tu piso/)).toBeNull();
  });
});

describe('proyección y selección de materias', () => {
  it('muestra el avance y las materias disponibles en la pantalla', async () => {
    const { usuario } = montar();
    const toggle = screen.getByRole('button', { name: /Proyección y selección/ });
    expect(toggle.textContent).toMatch('0/150');

    await usuario.click(toggle);

    expect(screen.getByRole('progressbar', { name: 'Créditos aprobados' })).toBeTruthy();
    const disponibles = screen.getByRole('region', { name: 'Materias disponibles' });
    expect(within(disponibles).getByText('TI-101')).toBeTruthy();
    expect(within(disponibles).getByText('TDS-001')).toBeTruthy();
  });
});

describe('exportar e importar el expediente', () => {
  let blobDescargado;
  let enlaceDescargado;

  beforeEach(() => {
    blobDescargado = null;
    enlaceDescargado = null;
    // jsdom no implementa descargas: se reemplazan las APIs del navegador.
    URL.createObjectURL = vi.fn((blob) => {
      blobDescargado = blob;
      return 'blob:prueba';
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() {
      enlaceDescargado = this;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete URL.createObjectURL;
    delete URL.revokeObjectURL;
  });

  it('exporta el expediente actual como un archivo JSON con su nombre', async () => {
    const materia = {
      codigo: 'TDS-001',
      estado: 'aprobada',
      notaFinal: 85,
      cuatrimestreCursado: '2026-1',
      dificultad: null,
    };
    const almacen = almacenFalso();
    almacen.setItem(CLAVE, serializar({ ...crearExpedienteVacio(), materiasCursadas: [materia] }));
    const { usuario } = montar(almacen);

    await usuario.click(screen.getByRole('button', { name: 'Exportar JSON' }));

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:prueba');
    expect(enlaceDescargado.download).toBe(NOMBRE_ARCHIVO);
    expect(enlaceDescargado.getAttribute('href')).toBe('blob:prueba');
    expect(blobDescargado.type).toBe('application/json');
    expect(JSON.parse(await blobDescargado.text()).materiasCursadas).toEqual([materia]);
  });

  it('importa un expediente de un archivo válido tras confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { almacen, usuario } = montar();
    const importada = {
      codigo: 'TDS-001',
      estado: 'aprobada',
      notaFinal: 95,
      cuatrimestreCursado: '2026-1',
      dificultad: null,
    };
    const archivo = new File(
      [serializar({ ...crearExpedienteVacio(), materiasCursadas: [importada] })],
      'expediente.json',
      { type: 'application/json' },
    );

    await usuario.upload(screen.getByLabelText('Archivo del expediente'), archivo);

    expect(window.confirm).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Nota: 95 · A · Ene–Abr 2026')).toBeTruthy();
    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas).toEqual([importada]);
  });

  it('un archivo dañado muestra el error y no toca el expediente', async () => {
    const confirmar = vi.spyOn(window, 'confirm');
    const { almacen, usuario } = montar();
    const archivo = new File(['esto no es json'], 'expediente.json', { type: 'application/json' });

    await usuario.upload(screen.getByLabelText('Archivo del expediente'), archivo);

    expect(screen.getByRole('alert').textContent).toMatch('No se pudo importar');
    expect(screen.getByRole('alert').textContent).toMatch('JSON válido');
    expect(confirmar).not.toHaveBeenCalled();
    expect(almacen.getItem(CLAVE)).toBeNull();
  });

  it('cancelar la confirmación deja el expediente como estaba', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { almacen, usuario } = montar();
    const archivo = new File(
      [
        serializar({
          ...crearExpedienteVacio(),
          materiasCursadas: [
            {
              codigo: 'TDS-001',
              estado: 'aprobada',
              notaFinal: 95,
              cuatrimestreCursado: '2026-1',
              dificultad: null,
            },
          ],
        }),
      ],
      'expediente.json',
      { type: 'application/json' },
    );

    await usuario.upload(screen.getByLabelText('Archivo del expediente'), archivo);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(almacen.getItem(CLAVE)).toBeNull();
    expect(screen.queryByText(/Nota:/)).toBeNull();
  });
});

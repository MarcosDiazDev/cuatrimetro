// @vitest-environment jsdom
import { StrictMode } from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { CLAVE } from '../../storage/almacen.js';
import { crearExpedienteVacio, serializar } from '../../storage/expediente.js';
import { descargarHorario } from '../../storage/archivos.js';
import { Horario } from './Horario.jsx';

vi.mock('../../storage/archivos.js', () => ({ descargarHorario: vi.fn() }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    if (this.open) throw new DOMException('ya abierto', 'InvalidStateError');
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  window.sessionStorage.clear();
});

function almacenFalso() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
  };
}

function montar(cursadas = []) {
  const almacen = almacenFalso();
  almacen.setItem(CLAVE, serializar({ ...crearExpedienteVacio(), materiasCursadas: cursadas }));
  render(
    <StrictMode>
      <ExpedienteProvider almacen={almacen}>
        <Horario />
      </ExpedienteProvider>
    </StrictMode>,
  );
  return { almacen, usuario: userEvent.setup() };
}

const seccion = (id, inicio, fin) => ({
  id,
  profesor: 'Ada',
  modalidad: 'presencial',
  aula: 'A-101',
  horarios: [{ dia: 1, inicio, fin }],
});

describe('página de horario', () => {
  it('desactiva la exportación mientras no hay clases elegidas', () => {
    montar([{ codigo: 'TDS-001', estado: 'en curso' }]);

    expect(screen.getByRole('button', { name: 'Exportar a Google Calendar' }).disabled).toBe(true);
    expect(screen.getByText('Sin secciones todavía.')).toBeTruthy();
  });

  it('agrega una sección desde el formulario y la deja elegida', async () => {
    const { usuario } = montar([{ codigo: 'TDS-001', estado: 'en curso' }]);

    await usuario.click(screen.getByRole('button', { name: 'Agregar sección' }));
    await usuario.type(screen.getByLabelText('Profesor (opcional)'), 'Ada Lovelace');
    await usuario.selectOptions(screen.getByLabelText('Modalidad'), 'presencial');
    await usuario.type(screen.getByLabelText('Aula o enlace (opcional)'), 'A-101');
    await usuario.selectOptions(screen.getByLabelText('Día'), '1');
    fireEvent.change(screen.getByLabelText('Inicio'), { target: { value: '08:00' } });
    fireEvent.change(screen.getByLabelText('Fin'), { target: { value: '09:30' } });
    await usuario.click(screen.getByRole('button', { name: 'Guardar sección' }));

    expect(screen.getByText('Ada Lovelace · Presencial · A-101')).toBeTruthy();
    expect(screen.getByText('Lunes · 08:00–09:30')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Elegida' }).checked).toBe(true);
    expect(screen.getByRole('button', { name: 'Exportar a Google Calendar' }).disabled).toBe(false);
  });

  it('importa un horario pegado como una sección de la materia', async () => {
    const { almacen, usuario } = montar([{ codigo: 'TDS-001', estado: 'en curso' }]);

    await usuario.selectOptions(screen.getByLabelText('Materia'), 'TDS-001');
    fireEvent.change(screen.getByLabelText('Horario pegado'), {
      target: { value: 'Lunes 08:00-09:30\nMiércoles 10:00-11:30' },
    });
    await usuario.click(screen.getByRole('button', { name: 'Importar sección' }));

    expect(await screen.findByText(/Se agregó una sección de/)).toBeTruthy();
    expect(screen.getByText('Lunes · 08:00–09:30')).toBeTruthy();
    expect(screen.getByText('Miércoles · 10:00–11:30')).toBeTruthy();
    await waitFor(() => {
      const guardada = JSON.parse(almacen.getItem(CLAVE)).materiasCursadas[0].secciones[0];
      expect(guardada.modalidad).toBe('presencial');
      expect(guardada.horarios).toEqual([
        { dia: 1, inicio: '08:00', fin: '09:30' },
        { dia: 3, inicio: '10:00', fin: '11:30' },
      ]);
    });
  });

  it('no importa un horario que no puede leer', async () => {
    const { almacen, usuario } = montar([{ codigo: 'TDS-001', estado: 'en curso' }]);

    await usuario.selectOptions(screen.getByLabelText('Materia'), 'TDS-001');
    fireEvent.change(screen.getByLabelText('Horario pegado'), {
      target: { value: 'Lunes sin hora' },
    });
    await usuario.click(screen.getByRole('button', { name: 'Importar sección' }));

    expect(screen.getByText(/no reconozco una hora/)).toBeTruthy();
    expect(JSON.parse(almacen.getItem(CLAVE)).materiasCursadas[0].secciones ?? []).toEqual([]);
  });

  it('avisa de los choques entre las secciones elegidas', () => {
    montar([
      {
        codigo: 'TDS-001',
        estado: 'en curso',
        secciones: [seccion('s1', '08:00', '09:00')],
        seccionElegida: 's1',
      },
      {
        codigo: 'TDS-002',
        estado: 'en curso',
        secciones: [seccion('s2', '08:30', '09:30')],
        seccionElegida: 's2',
      },
    ]);

    const alerta = screen.getByRole('alert');
    expect(alerta.textContent).toContain('Hay choques de horario');
    expect(alerta.textContent).toContain('Introducción a la elaboración de Algoritmos');
    expect(alerta.textContent).toContain('Fundamentos de programación');
    expect(alerta.textContent).toContain('lunes de 08:30 a 09:00');
  });

  it('avisa de las materias en curso sin notas registradas', () => {
    montar([{ codigo: 'TDS-001', estado: 'en curso' }]);

    expect(screen.getByRole('heading', { name: 'Notas sin registrar' })).toBeTruthy();
    expect(screen.getByText(/todavía no tiene ninguna nota registrada/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Registrar notas en el pensum' })).toBeTruthy();
  });

  it('deja de avisar cuando la materia ya tiene una nota', () => {
    montar([
      {
        codigo: 'TDS-001',
        estado: 'en curso',
        notaFinal: null,
        evaluaciones: [
          {
            id: 'e1',
            periodo: 1,
            tipo: 'parcial',
            nombre: 'Parcial 1',
            posibles: 20,
            obtenidos: 18,
            fecha: null,
          },
        ],
      },
    ]);

    expect(screen.queryByRole('heading', { name: 'Notas sin registrar' })).toBeNull();
  });

  it('exporta el calendario cuando hay secciones', async () => {
    const { usuario } = montar([
      {
        codigo: 'TDS-001',
        estado: 'en curso',
        secciones: [seccion('s1', '08:00', '09:00')],
        seccionElegida: 's1',
      },
    ]);

    await usuario.click(screen.getByRole('button', { name: 'Exportar a Google Calendar' }));

    expect(descargarHorario).toHaveBeenCalledTimes(1);
    expect(descargarHorario.mock.calls[0][0]).toContain('BEGIN:VCALENDAR');
    expect(screen.getByText(/Calendario descargado/)).toBeTruthy();
  });

  it('muestra la próxima evaluación pendiente y la incluye en el calendario', async () => {
    const futura = new Date();
    futura.setDate(futura.getDate() + 5);
    const fecha = `${futura.getFullYear()}-${String(futura.getMonth() + 1).padStart(2, '0')}-${String(
      futura.getDate(),
    ).padStart(2, '0')}`;

    const { usuario } = montar([
      {
        codigo: 'TDS-001',
        estado: 'en curso',
        evaluaciones: [
          {
            id: 'e1',
            periodo: 1,
            tipo: 'parcial',
            nombre: 'Parcial 1',
            fecha,
            posibles: 30,
            obtenidos: null,
          },
        ],
      },
    ]);

    expect(
      screen.getByRole('heading', {
        name: /Parcial 1 · Introducción a la elaboración de Algoritmos/,
      }),
    ).toBeTruthy();
    expect(screen.getAllByText(/Parcial 1/).length).toBeGreaterThan(0);

    await usuario.click(screen.getByRole('button', { name: 'Exportar a Google Calendar' }));

    expect(descargarHorario).toHaveBeenCalledTimes(1);
    expect(descargarHorario.mock.calls[0][0]).toContain('BEGIN:VALARM');
    expect(descargarHorario.mock.calls[0][0]).toContain('TRIGGER:-P1D');
  });
});

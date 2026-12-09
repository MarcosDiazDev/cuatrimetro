// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { CLAVE } from '../../storage/almacen.js';
import { crearExpedienteVacio, serializar } from '../../storage/expediente.js';
import { Historial } from './Historial.jsx';

afterEach(cleanup);

beforeEach(() => {
  window.sessionStorage.clear();
});

function almacenFalso() {
  const datos = new Map();
  return {
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
  };
}

function montar(cursadas = []) {
  const almacen = almacenFalso();
  almacen.setItem(CLAVE, serializar({ ...crearExpedienteVacio(), materiasCursadas: cursadas }));
  render(
    <ExpedienteProvider almacen={almacen}>
      <Historial />
    </ExpedienteProvider>,
  );
  return { usuario: userEvent.setup() };
}

const cursadas = [
  {
    codigo: 'TI-101',
    estado: 'aprobada',
    notaFinal: 90,
    cuatrimestreCursado: '2026-1',
    dificultad: null,
  },
  {
    codigo: 'TDS-001',
    estado: 'aprobada',
    notaFinal: 95,
    cuatrimestreCursado: '2026-1',
    dificultad: null,
  },
  {
    codigo: 'HIS-101',
    estado: 'aprobada',
    notaFinal: 95,
    cuatrimestreCursado: '2026-2',
    dificultad: null,
  },
  {
    codigo: 'ESP-101',
    estado: 'en curso',
    notaFinal: null,
    cuatrimestreCursado: '2026-3',
    dificultad: null,
    evaluaciones: [{ id: 'e1', periodo: 1, tipo: 'parcial', posibles: 20, obtenidos: 18 }],
  },
];

describe('página de historial', () => {
  it('muestra el resumen, la gráfica, los hitos, la racha y los logros', () => {
    montar(cursadas);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Historial y logros');
    expect(screen.getByRole('img', { name: /Evolución del promedio/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Hitos de carrera' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Racha' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Logros' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Historial por cuatrimestre' })).toBeTruthy();
    expect(screen.getByText('38 créditos')).toBeTruthy();
    expect(screen.getByText('Primer paso')).toBeTruthy();
    expect(screen.getByText('En curso')).toBeTruthy();
  });

  it('calcula la racha solo con cuatrimestres cerrados', () => {
    montar(cursadas);

    expect(screen.getByText('actual').previousElementSibling.textContent).toBe('2');
    expect(screen.getByText('máxima').previousElementSibling.textContent).toBe('2');
  });

  it('cambia la gráfica entre promedio y GPA', async () => {
    const { usuario } = montar(cursadas);

    const botonGpa = screen.getByRole('button', { name: 'GPA' });
    await usuario.click(botonGpa);

    expect(botonGpa.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('img', { name: /Evolución del GPA/ })).toBeTruthy();
  });

  it('muestra un estado vacío sin materias calificadas', () => {
    montar([]);

    expect(screen.getByText(/Aún no hay materias calificadas/)).toBeTruthy();
    expect(screen.queryByRole('img', { name: /Evolución/ })).toBeNull();
  });
});

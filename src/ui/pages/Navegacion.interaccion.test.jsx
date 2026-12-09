// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App.jsx';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { CLAVE } from '../../storage/almacen.js';
import { crearExpedienteVacio, serializar } from '../../storage/expediente.js';

afterEach(cleanup);

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  window.sessionStorage.clear();
});

function almacenFalso() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
  };
}

function almacenCon(materias = []) {
  const almacen = almacenFalso();
  almacen.setItem(CLAVE, serializar({ ...crearExpedienteVacio(), materiasCursadas: materias }));
  return almacen;
}

function montar(almacen = almacenFalso()) {
  render(
    <ExpedienteProvider almacen={almacen}>
      <App />
    </ExpedienteProvider>,
  );
  return { almacen, usuario: userEvent.setup() };
}

const titulo = () => screen.getByRole('heading', { level: 1 }).textContent;

describe('navegación principal', () => {
  it('abre en el pensum y marca el enlace activo', () => {
    montar();

    expect(titulo()).toBe('Pensum');
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Pensum' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Promedios' }).getAttribute('aria-current')).toBeNull();
  });

  it('navega entre páginas y respeta atrás y adelante', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('link', { name: 'Promedios' }));
    expect(titulo()).toBe('Promedios y beca');
    expect(screen.getByRole('link', { name: 'Promedios' }).getAttribute('aria-current')).toBe(
      'page',
    );

    await act(async () => {
      window.history.back();
    });
    await waitFor(() => expect(titulo()).toBe('Pensum'));

    await act(async () => {
      window.history.forward();
    });
    await waitFor(() => expect(titulo()).toBe('Promedios y beca'));
  });

  it('abre una página directamente por su URL', () => {
    window.history.replaceState({}, '', '/proyeccion');

    montar();

    expect(titulo()).toBe('Proyección y selección');
    expect(screen.getByRole('link', { name: 'Proyección' }).getAttribute('aria-current')).toBe(
      'page',
    );
  });

  it('abre el historial directamente por su URL', () => {
    window.history.replaceState({}, '', '/historial');

    montar();

    expect(titulo()).toBe('Historial y logros');
    expect(screen.getByRole('link', { name: 'Historial' }).getAttribute('aria-current')).toBe(
      'page',
    );
  });

  it('muestra una página no encontrada y permite volver', async () => {
    window.history.replaceState({}, '', '/no-existe');
    const { usuario } = montar();

    expect(titulo()).toBe('Página no encontrada');

    await usuario.click(screen.getByRole('link', { name: 'Volver al pensum' }));

    expect(titulo()).toBe('Pensum');
    expect(window.location.pathname).toBe('/');
  });
});

describe('números del encabezado', () => {
  it('lleva del GPA a promedios y del avance a proyección', async () => {
    const materia = {
      codigo: 'TDS-001',
      estado: 'aprobada',
      notaFinal: 95,
      cuatrimestreCursado: '2026-1',
      dificultad: null,
    };
    const { usuario } = montar(almacenCon([materia]));

    await usuario.click(screen.getByRole('link', { name: /Ver promedios: GPA 4.00/ }));
    expect(titulo()).toBe('Promedios y beca');
    expect(screen.getAllByText('95.0').length).toBeGreaterThan(0);

    await act(async () => {
      window.history.back();
    });
    await waitFor(() => expect(titulo()).toBe('Pensum'));

    await usuario.click(screen.getByRole('link', { name: /Ver proyección: .* de avance/ }));
    expect(titulo()).toBe('Proyección y selección');
  });
});

describe('estado compartido', () => {
  it('conserva el cuatrimestre elegido al volver al pensum', async () => {
    const { usuario } = montar();
    const cuatrimestre3 = screen.getByRole('tab', { name: /^Cuatrimestre 3:/ });

    await usuario.click(cuatrimestre3);
    expect(cuatrimestre3.getAttribute('aria-selected')).toBe('true');

    await usuario.click(screen.getByRole('link', { name: 'Promedios' }));
    expect(titulo()).toBe('Promedios y beca');

    await act(async () => {
      window.history.back();
    });
    await waitFor(() => expect(titulo()).toBe('Pensum'));

    expect(
      screen.getByRole('tab', { name: /^Cuatrimestre 3:/ }).getAttribute('aria-selected'),
    ).toBe('true');
  });

  it('usa los mismos datos en el pensum y en promedios', async () => {
    const materia = {
      codigo: 'TDS-001',
      estado: 'aprobada',
      notaFinal: 95,
      cuatrimestreCursado: '2026-1',
      dificultad: null,
    };
    const { usuario } = montar(almacenCon([materia]));

    expect(screen.getByRole('link', { name: /Ver promedios: GPA 4.00/ })).toBeTruthy();

    await usuario.click(screen.getByRole('link', { name: 'Promedios' }));

    expect(screen.getAllByText('95.0').length).toBeGreaterThan(0);
    expect(screen.getAllByText('4.00').length).toBeGreaterThan(0);
  });
});

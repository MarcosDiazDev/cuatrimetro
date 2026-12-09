// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Enlace } from './Enlace.jsx';
import { navegar, useRuta } from './useRuta.js';
import { normalizarRuta, tituloDeRuta } from './rutas.js';

function RutaActual() {
  const ruta = useRuta();
  return <span data-testid="ruta">{ruta}</span>;
}

function App() {
  return (
    <>
      <RutaActual />
      <Enlace href="/promedios">Promedios</Enlace>
    </>
  );
}

beforeEach(() => {
  window.history.replaceState({}, '', '/');
});

afterEach(cleanup);

describe('rutas', () => {
  it('normaliza barras finales y la raíz', () => {
    expect(normalizarRuta('/promedios/')).toBe('/promedios');
    expect(normalizarRuta('/proyeccion///')).toBe('/proyeccion');
    expect(normalizarRuta('/')).toBe('/');
    expect(normalizarRuta('')).toBe('/');
  });

  it('devuelve el título de cada ruta y uno genérico para las desconocidas', () => {
    expect(tituloDeRuta('/')).toBe('Pensum');
    expect(tituloDeRuta('/horario')).toBe('Horario y calendario');
    expect(tituloDeRuta('/perfil')).toBe('Perfil y expediente');
    expect(tituloDeRuta('/no-existe')).toBe('Página no encontrada');
  });
});

describe('useRuta y Enlace', () => {
  it('lee la ruta actual al montar', () => {
    window.history.replaceState({}, '', '/proyeccion');

    render(<App />);

    expect(screen.getByTestId('ruta').textContent).toBe('/proyeccion');
  });

  it('cambia de ruta al pulsar un enlace interno y actualiza la URL', async () => {
    const usuario = userEvent.setup();
    render(<App />);

    await usuario.click(screen.getByRole('link', { name: 'Promedios' }));

    expect(screen.getByTestId('ruta').textContent).toBe('/promedios');
    expect(window.location.pathname).toBe('/promedios');
  });

  it('vuelve atrás y adelante con el historial del navegador', async () => {
    const usuario = userEvent.setup();
    render(<App />);

    await usuario.click(screen.getByRole('link', { name: 'Promedios' }));
    expect(screen.getByTestId('ruta').textContent).toBe('/promedios');

    await act(async () => {
      window.history.back();
    });
    await waitFor(() => expect(screen.getByTestId('ruta').textContent).toBe('/'));

    await act(async () => {
      window.history.forward();
    });
    await waitFor(() => expect(screen.getByTestId('ruta').textContent).toBe('/promedios'));
  });

  it('navegar acepta reemplazar la entrada actual', () => {
    render(<App />);

    act(() => navegar('/perfil', { reemplazar: true }));

    expect(screen.getByTestId('ruta').textContent).toBe('/perfil');
    expect(window.location.pathname).toBe('/perfil');
  });
});

// @vitest-environment jsdom
import { StrictMode } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { CLAVE } from '../../storage/almacen.js';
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

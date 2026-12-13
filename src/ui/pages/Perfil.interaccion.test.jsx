// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpedienteProvider } from '../../state/ExpedienteProvider.jsx';
import { NOMBRE_ARCHIVO } from '../../storage/archivos.js';
import { CLAVE } from '../../storage/almacen.js';
import { crearExpedienteVacio, serializar } from '../../storage/expediente.js';
import { Perfil } from './Perfil.jsx';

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
    <ExpedienteProvider almacen={almacen}>
      <Perfil />
    </ExpedienteProvider>,
  );
  return { almacen, usuario: userEvent.setup() };
}

const campo = (etiqueta) => screen.getByLabelText(new RegExp(etiqueta));

async function escribir(usuario, etiqueta, valor) {
  const input = campo(etiqueta);
  await usuario.clear(input);
  await usuario.type(input, valor);
}

describe('Perfil: reglas de la beca', () => {
  it('muestra las reglas actuales', () => {
    montar();

    expect(campo('Nota mínima para aprobar').value).toBe('70');
    expect(campo('Umbral de notify').value).toBe('88');
    expect(campo('GPA mínimo para la beca').value).toBe('3.8');
    expect(campo('Piso personal').value).toBe('80');
    expect(campo('Objetivo A').value).toBe('90');
    expect(campo('Objetivo B').value).toBe('80');
    expect(campo('Objetivo C').value).toBe('70');
    expect(screen.getByLabelText(/Avisar cuando una materia/).checked).toBe(true);
  });

  it('guarda las reglas y las persiste en el expediente', async () => {
    const { almacen, usuario } = montar();

    await escribir(usuario, 'Umbral de notify', '90');
    await escribir(usuario, 'Objetivo A', '95');
    await usuario.click(screen.getByLabelText(/Avisar cuando una materia/));
    await usuario.click(screen.getByRole('button', { name: 'Guardar reglas' }));

    expect(screen.getByRole('status').textContent).toMatch('Reglas guardadas');
    await waitFor(() => {
      const umbrales = JSON.parse(almacen.getItem(CLAVE)).configuracion.umbrales;
      expect(umbrales.notify).toBe(90);
      expect(umbrales.objetivos.a).toBe(95);
      expect(umbrales.avisarPiso).toBe(false);
    });
  });

  it('muestra los errores y no guarda reglas inválidas', async () => {
    const { almacen, usuario } = montar();

    await escribir(usuario, 'Nota mínima para aprobar', '101');
    await escribir(usuario, 'GPA mínimo para la beca', '4.5');
    await escribir(usuario, 'Objetivo A', '70');
    await escribir(usuario, 'Objetivo B', '80');
    await usuario.click(screen.getByRole('button', { name: 'Guardar reglas' }));

    expect(screen.getByText(/La nota mínima para aprobar debe ser/)).toBeTruthy();
    expect(screen.getByText(/El GPA mínimo de la beca debe ser/)).toBeTruthy();
    expect(screen.getByText(/Los objetivos deben ir de mayor a menor/)).toBeTruthy();
    expect(
      screen
        .getAllByRole('alert')
        .some((elemento) => elemento.textContent.includes('Revisa los campos marcados')),
    ).toBe(true);
    expect(almacen.getItem(CLAVE)).toBeNull();
  });

  it('descarta los cambios locales sin tocar el expediente', async () => {
    const { almacen, usuario } = montar();

    await escribir(usuario, 'Umbral de notify', '90');
    await usuario.click(screen.getByRole('button', { name: 'Descartar cambios' }));

    expect(campo('Umbral de notify').value).toBe('88');
    expect(almacen.getItem(CLAVE)).toBeNull();
  });
});

describe('Perfil: pasantía', () => {
  it('guarda las horas acumuladas', async () => {
    const { almacen, usuario } = montar();

    await escribir(usuario, 'Horas acumuladas', '150');
    await usuario.click(screen.getByRole('button', { name: 'Guardar horas' }));

    expect(screen.getByRole('status').textContent).toMatch('Horas guardadas');
    await waitFor(() =>
      expect(JSON.parse(almacen.getItem(CLAVE)).configuracion.pasantiaHorasAcumuladas).toBe(150),
    );
  });

  it('rechaza horas fuera del total del pensum', async () => {
    const { almacen, usuario } = montar();

    await escribir(usuario, 'Horas acumuladas', '401');
    await usuario.click(screen.getByRole('button', { name: 'Guardar horas' }));

    expect(screen.getByText(/Las horas deben ser un número entre 0 y 400/)).toBeTruthy();
    expect(almacen.getItem(CLAVE)).toBeNull();
  });
});

describe('Perfil: apariencia', () => {
  it('cambia el tema y lo persiste en el expediente', async () => {
    const { almacen, usuario } = montar();

    await usuario.click(screen.getByLabelText('Claro'));

    expect(screen.getByLabelText('Claro').checked).toBe(true);
    await waitFor(() =>
      expect(JSON.parse(almacen.getItem(CLAVE)).configuracion.tema).toBe('claro'),
    );
  });
});

describe('Perfil: exportar e importar', () => {
  let blobDescargado;
  let enlaceDescargado;

  function prepararDescarga() {
    blobDescargado = null;
    enlaceDescargado = null;
    URL.createObjectURL = vi.fn((blob) => {
      blobDescargado = blob;
      return 'blob:prueba';
    });
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() {
      enlaceDescargado = this;
    });
  }

  afterEach(() => {
    vi.restoreAllMocks();
    delete URL.createObjectURL;
    delete URL.revokeObjectURL;
  });

  it('exporta el expediente actual como un archivo JSON con su nombre', async () => {
    prepararDescarga();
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

  it('importa un expediente válido y sincroniza el formulario', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const base = crearExpedienteVacio();
    const { almacen, usuario } = montar();
    const importado = {
      ...base,
      configuracion: {
        ...base.configuracion,
        umbrales: { ...base.configuracion.umbrales, notify: 91 },
        pasantiaHorasAcumuladas: 150,
      },
    };
    const archivo = new File([serializar(importado)], 'expediente.json', {
      type: 'application/json',
    });

    await usuario.upload(screen.getByLabelText('Archivo del expediente'), archivo);

    expect(window.confirm).toHaveBeenCalledTimes(1);
    expect(await screen.findByDisplayValue('91')).toBeTruthy();
    expect(await screen.findByDisplayValue('150')).toBeTruthy();
    expect(JSON.parse(almacen.getItem(CLAVE)).configuracion.umbrales.notify).toBe(91);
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
      [serializar({ ...crearExpedienteVacio(), materiasCursadas: [] })],
      'expediente.json',
      { type: 'application/json' },
    );

    await usuario.upload(screen.getByLabelText('Archivo del expediente'), archivo);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(almacen.getItem(CLAVE)).toBeNull();
  });
});

import { describe, it, expect, vi } from 'vitest';
import {
  NOMBRE_ARCHIVO,
  NOMBRE_HORARIO,
  descargar,
  descargarHorario,
  importarExpediente,
  textoExportacion,
} from './archivos.js';
import { crearExpedienteVacio, serializar } from './expediente.js';

/** Un navegador en memoria: captura el blob descargado y el enlace que se pulsa. */
function crearNavegadorFalso() {
  const descargado = { texto: null, tipo: null, nombre: null };
  const blob = class {
    constructor(partes, opciones) {
      descargado.texto = partes.join('');
      descargado.tipo = opciones?.type;
    }
  };
  const url = {
    createObjectURL: vi.fn(() => 'blob:falso'),
    revokeObjectURL: vi.fn(),
  };
  const enlace = {
    href: '',
    download: '',
    click: vi.fn(),
    remove: vi.fn(),
  };
  const document = {
    createElement: vi.fn(() => enlace),
    body: { appendChild: vi.fn() },
  };
  return { navegador: { Blob: blob, URL: url, document }, descargado, url, enlace };
}

describe('textoExportacion', () => {
  it('devuelve el expediente como JSON válido y formateado', () => {
    const expediente = crearExpedienteVacio();
    const texto = textoExportacion(expediente);
    expect(texto).toBe(serializar(expediente));
    expect(JSON.parse(texto)).toEqual(expediente);
  });

  it('rechaza un expediente inválido sin producir texto', () => {
    expect(() => textoExportacion({ version: 1 })).toThrow();
  });
});

describe('descargar', () => {
  it('descarga el texto como JSON con el nombre esperado', () => {
    const { navegador, descargado, url, enlace } = crearNavegadorFalso();
    descargar('{"hola":1}', navegador);

    expect(descargado.texto).toBe('{"hola":1}');
    expect(descargado.tipo).toBe('application/json');
    expect(enlace.download).toBe(NOMBRE_ARCHIVO);
    expect(enlace.href).toBe('blob:falso');
    expect(navegador.document.body.appendChild).toHaveBeenCalledWith(enlace);
    expect(enlace.click).toHaveBeenCalledTimes(1);
    expect(enlace.remove).toHaveBeenCalledTimes(1);
    expect(url.revokeObjectURL).toHaveBeenCalledWith('blob:falso');
  });

  it('descarga el horario como calendario ICS', () => {
    const { navegador, descargado, url, enlace } = crearNavegadorFalso();
    descargarHorario('BEGIN:VCALENDAR', navegador);

    expect(descargado.texto).toBe('BEGIN:VCALENDAR');
    expect(descargado.tipo).toBe('text/calendar;charset=utf-8');
    expect(enlace.download).toBe(NOMBRE_HORARIO);
    expect(url.revokeObjectURL).toHaveBeenCalledWith('blob:falso');
  });
});

describe('importarExpediente', () => {
  it('devuelve el expediente que traía el archivo', async () => {
    const expediente = crearExpedienteVacio();
    expediente.materiasCursadas.push({
      codigo: 'TDS-001',
      estado: 'aprobada',
      notaFinal: 95,
      cuatrimestreCursado: '2026-1',
      dificultad: null,
    });
    const archivo = new File([serializar(expediente)], 'mio.json', { type: 'application/json' });

    await expect(importarExpediente(archivo)).resolves.toEqual(expediente);
  });

  it('rechaza un archivo que no es JSON con un mensaje claro', async () => {
    const archivo = new File(['esto no es json'], 'mio.json');
    await expect(importarExpediente(archivo)).rejects.toThrow('no es un JSON válido');
  });

  it('rechaza un archivo de una versión más nueva que la app', async () => {
    const archivo = new File(
      [JSON.stringify({ version: 99, materiasCursadas: [] })],
      'futuro.json',
    );
    await expect(importarExpediente(archivo)).rejects.toThrow(/versión más nueva/);
  });

  it('rechaza un JSON que no tiene la forma de un expediente', async () => {
    const archivo = new File([JSON.stringify({ otro: 'dato' })], 'raro.json');
    await expect(importarExpediente(archivo)).rejects.toThrow();
  });
});

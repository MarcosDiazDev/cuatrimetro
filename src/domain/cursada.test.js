import { describe, it, expect } from 'vitest';
import {
  construirCursada,
  etiquetaCuatrimestre,
  formularioInicial,
  listarCuatrimestres,
  validarCursada,
} from './cursada.js';

const aprobada = {
  estado: 'aprobada',
  notaFinal: 95,
  cuatrimestreCursado: '2026-2',
  dificultad: '',
};

describe('validarCursada', () => {
  it('acepta una materia aprobada con todos sus datos', () => {
    expect(validarCursada(aprobada)).toEqual({ valida: true, errores: {} });
  });

  it('exige elegir un estado válido', () => {
    expect(validarCursada({ ...aprobada, estado: '' }).errores.estado).toMatch(/estado/);
    expect(validarCursada({ ...aprobada, estado: 'cursada' }).errores.estado).toMatch(/estado/);
  });

  it('exige nota en aprobadas y reprobadas, pero no en en curso ni retiradas', () => {
    expect(validarCursada({ ...aprobada, notaFinal: '' }).errores.notaFinal).toMatch(/nota/i);
    expect(validarCursada({ ...aprobada, estado: 'reprobada', notaFinal: '' }).valida).toBe(false);
    expect(validarCursada({ ...aprobada, estado: 'en curso', notaFinal: '' }).valida).toBe(true);
    expect(validarCursada({ ...aprobada, estado: 'retirada', notaFinal: '' }).valida).toBe(true);
  });

  it('rechaza notas fuera de 0 a 100 o que no son números', () => {
    for (const nota of [101, -1, 'abc']) {
      const { errores } = validarCursada({ ...aprobada, notaFinal: nota });
      expect(errores.notaFinal, `nota ${nota}`).toMatch(/entre 0 y 100/);
    }
  });

  it('exige que la nota cuadre con el estado: 70 aprueba y 69 reprueba', () => {
    expect(validarCursada({ ...aprobada, notaFinal: 70 }).valida).toBe(true);
    expect(validarCursada({ ...aprobada, notaFinal: 69 }).errores.notaFinal).toMatch(/aprobada/);
    const reprobada = { ...aprobada, estado: 'reprobada' };
    expect(validarCursada({ ...reprobada, notaFinal: 69 }).valida).toBe(true);
    expect(validarCursada({ ...reprobada, notaFinal: 70 }).errores.notaFinal).toMatch(/reprobada/);
  });

  it('respeta el umbral de aprobación configurado', () => {
    const resultado = validarCursada({ ...aprobada, notaFinal: 72 }, { umbralAprobar: 75 });
    expect(resultado.errores.notaFinal).toMatch(/75/);
  });

  it('exige un cuatrimestre con el formato AAAA-N, de 1 a 3', () => {
    expect(validarCursada({ ...aprobada, cuatrimestreCursado: '2026-3' }).valida).toBe(true);
    for (const valor of ['', '2026-4', '26-1', '2026-0', undefined]) {
      const { errores } = validarCursada({ ...aprobada, cuatrimestreCursado: valor });
      expect(errores.cuatrimestreCursado, `valor ${valor}`).toBeDefined();
    }
  });

  it('la dificultad es opcional, pero si se pone va de 1 a 5 y es entera', () => {
    expect(validarCursada({ ...aprobada, dificultad: '' }).valida).toBe(true);
    expect(validarCursada({ ...aprobada, dificultad: 3 }).valida).toBe(true);
    for (const valor of [0, 6, 2.5, 'x']) {
      expect(validarCursada({ ...aprobada, dificultad: valor }).errores.dificultad).toBeDefined();
    }
  });
});

describe('construirCursada', () => {
  it('guarda la nota como número y no guarda la letra', () => {
    const cursada = construirCursada('TDS-002', { ...aprobada, notaFinal: '99', dificultad: '4' });
    expect(cursada).toEqual({
      codigo: 'TDS-002',
      estado: 'aprobada',
      notaFinal: 99,
      cuatrimestreCursado: '2026-2',
      dificultad: 4,
    });
    expect(cursada).not.toHaveProperty('letra');
  });

  it('deja la nota en null si la materia no la lleva, aunque haya algo escrito', () => {
    const cursada = construirCursada('TDS-003', {
      ...aprobada,
      estado: 'en curso',
      notaFinal: 88,
    });
    expect(cursada.notaFinal).toBeNull();
    expect(cursada.dificultad).toBeNull();
  });
});

describe('formularioInicial', () => {
  it('sin cursada devuelve todo vacío', () => {
    expect(formularioInicial(null)).toEqual({
      estado: '',
      notaFinal: '',
      cuatrimestreCursado: '',
      dificultad: '',
    });
  });

  it('con una cursada trae sus datos, y la nota null queda vacía', () => {
    const cursada = { codigo: 'TDS-003', estado: 'en curso', notaFinal: null, dificultad: 4 };
    expect(formularioInicial(cursada)).toEqual({
      estado: 'en curso',
      notaFinal: '',
      cuatrimestreCursado: '',
      dificultad: 4,
    });
  });
});

describe('cuatrimestres cursados', () => {
  it('etiqueta cada cuatrimestre con sus meses y el año', () => {
    expect(etiquetaCuatrimestre('2026-1')).toBe('Ene–Abr 2026');
    expect(etiquetaCuatrimestre('2026-2')).toBe('May–Ago 2026');
    expect(etiquetaCuatrimestre('2026-3')).toBe('Sep–Dic 2026');
    expect(etiquetaCuatrimestre('basura')).toBe('');
    expect(etiquetaCuatrimestre(undefined)).toBe('');
  });

  it('lista tres cuatrimestres por año, en orden', () => {
    const lista = listarCuatrimestres(2026, 2027);
    expect(lista.map((c) => c.valor)).toEqual([
      '2026-1',
      '2026-2',
      '2026-3',
      '2027-1',
      '2027-2',
      '2027-3',
    ]);
    expect(lista[0].etiqueta).toBe('Ene–Abr 2026');
  });
});

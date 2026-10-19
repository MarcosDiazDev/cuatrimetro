import { describe, it, expect } from 'vitest';
import pensum from '../data/pensum.json';
import {
  estadoDeMateria,
  indicePorCodigo,
  pensumPorCuatrimestre,
  resumenCreditos,
  resumenCuatrimestre,
} from './pensum.js';

const { materias } = pensum;
const porCodigo = new Map(materias.map((m) => [m.codigo, m]));
const sumaCreditos = (lista) => lista.reduce((total, m) => total + m.creditos, 0);

describe('pensum.json', () => {
  it('tiene 48 materias con códigos únicos', () => {
    expect(materias).toHaveLength(48);
    expect(porCodigo.size).toBe(48);
  });

  it('suma 150 créditos, igual que el total declarado', () => {
    expect(sumaCreditos(materias)).toBe(150);
    expect(pensum.totalCreditos).toBe(150);
  });

  it('suma los créditos esperados en cada cuatrimestre', () => {
    const esperado = { 1: 24, 2: 23, 3: 24, 4: 19, 5: 24, 6: 18, 7: 18 };
    for (const [cuatrimestre, total] of Object.entries(esperado)) {
      const delCuatrimestre = materias.filter((m) => m.cuatrimestre === Number(cuatrimestre));
      expect(sumaCreditos(delCuatrimestre), `cuatrimestre ${cuatrimestre}`).toBe(total);
    }
  });

  it('todo prerrequisito y correquisito apunta a una materia que existe', () => {
    for (const m of materias) {
      for (const codigo of [...m.prerrequisitos, ...m.correquisitos]) {
        expect(porCodigo.has(codigo), `${m.codigo} depende de ${codigo}`).toBe(true);
      }
    }
  });

  it('los prerrequisitos están siempre en cuatrimestres anteriores', () => {
    for (const m of materias) {
      for (const codigo of m.prerrequisitos) {
        const previa = porCodigo.get(codigo);
        expect(previa.cuatrimestre, `${codigo} antes de ${m.codigo}`).toBeLessThan(m.cuatrimestre);
      }
    }
  });

  it('los correquisitos se cursan en el mismo cuatrimestre', () => {
    for (const m of materias) {
      for (const codigo of m.correquisitos) {
        expect(porCodigo.get(codigo).cuatrimestre, `${m.codigo} con ${codigo}`).toBe(
          m.cuatrimestre,
        );
      }
    }
  });

  it('las materias de 0 créditos son inglés (niveles 1 a 4), Educación Física y Educación Constitucional', () => {
    const sinCreditos = materias.filter((m) => m.creditos === 0).map((m) => m.codigo);
    expect(sinCreditos.sort()).toEqual([
      'CBG-010',
      'DEP-101',
      'ING-001',
      'ING-002',
      'ING-003',
      'ING-004',
    ]);
  });

  it('hay dos electivas de 3 créditos, TDS-015 y TDS-016, en los cuatrimestres 5 y 6', () => {
    const electivas = materias.filter((m) => m.tipo === 'electiva');
    expect(electivas.map((m) => [m.codigo, m.cuatrimestre, m.creditos])).toEqual([
      ['TDS-015', 5, 3],
      ['TDS-016', 6, 3],
    ]);
  });

  it('el Proyecto Final exige Programación Paralela e Introducción a la ingeniería de software', () => {
    expect(porCodigo.get('TDS-601').prerrequisitos).toEqual(['TDS-009', 'TDS-303']);
  });
});

describe('pensum (helpers)', () => {
  it('agrupa las materias en los 7 cuatrimestres, en orden y con sus créditos', () => {
    const grupos = pensumPorCuatrimestre(materias);
    expect(grupos.map((g) => g.cuatrimestre)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(grupos.map((g) => g.creditos)).toEqual([24, 23, 24, 19, 24, 18, 18]);
    expect(grupos[0].materias).toHaveLength(9);
    expect(grupos[6].materias).toHaveLength(5);
  });

  it('indexa las 48 materias por código', () => {
    const indice = indicePorCodigo(materias);
    expect(indice.size).toBe(48);
    expect(indice.get('TDS-601').nombre).toBe('Proyecto Final TDS');
  });

  it('marca como pendiente la materia que no está en el expediente', () => {
    expect(estadoDeMateria('TDS-002', [])).toEqual({ tipo: 'pendiente', etiqueta: 'Pendiente' });
  });

  it('traduce el estado de la cursada, y sin estado queda como cursada', () => {
    expect(estadoDeMateria('TDS-002', [{ codigo: 'TDS-002', estado: 'aprobada' }])).toEqual({
      tipo: 'aprobada',
      etiqueta: 'Aprobada',
    });
    expect(estadoDeMateria('TDS-002', [{ codigo: 'TDS-002', estado: 'en curso' }])).toEqual({
      tipo: 'en-curso',
      etiqueta: 'En curso',
    });
    expect(estadoDeMateria('TDS-002', [{ codigo: 'TDS-002' }])).toEqual({
      tipo: 'cursada',
      etiqueta: 'Cursada',
    });
  });

  it('resume créditos aprobados, en curso y avance sin excederse del total', () => {
    expect(resumenCreditos([], materias)).toEqual({
      aprobados: 0,
      enCurso: 0,
      total: 150,
      porcentaje: 0,
    });
    const resumen = resumenCreditos(
      [
        { codigo: 'MAT-001', estado: 'aprobada' },
        { codigo: 'TDS-002', estado: 'en curso' },
        { codigo: 'NO-EXISTE', estado: 'aprobada' },
      ],
      materias,
    );
    expect(resumen).toEqual({ aprobados: 5, enCurso: 4, total: 150, porcentaje: 3 });
  });

  it('resume el avance de cada cuatrimestre por materias cursadas', () => {
    const grupos = pensumPorCuatrimestre(materias);
    const cuatrimestre1 = grupos.find((g) => g.cuatrimestre === 1);
    expect(
      resumenCuatrimestre(1, cuatrimestre1.materias, [
        { codigo: 'MAT-001', estado: 'aprobada' },
        { codigo: 'TDS-001', estado: 'en curso' },
      ]),
    ).toEqual({ cuatrimestre: 1, aprobados: 5, enCurso: 4, total: 24 });
  });
});

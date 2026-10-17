import { describe, it, expect } from 'vitest';
import pensum from '../data/pensum.json';

const { materias } = pensum;
const porCodigo = new Map(materias.map((m) => [m.codigo, m]));
const sumaCreditos = (lista) => lista.reduce((total, m) => total + m.creditos, 0);

describe('pensum.json', () => {
  it('tiene 47 materias con códigos únicos', () => {
    expect(materias).toHaveLength(47);
    expect(porCodigo.size).toBe(47);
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

  it('las materias de 0 créditos son inglés (niveles 1 a 4) y Educación Física', () => {
    const sinCreditos = materias.filter((m) => m.creditos === 0).map((m) => m.codigo);
    expect(sinCreditos.sort()).toEqual(['DEP-101', 'ING-001', 'ING-002', 'ING-003', 'ING-004']);
  });

  it('hay dos electivas de 3 créditos, en los cuatrimestres 5 y 6', () => {
    const electivas = materias.filter((m) => m.tipo === 'electiva');
    expect(electivas.map((m) => [m.cuatrimestre, m.creditos])).toEqual([
      [5, 3],
      [6, 3],
    ]);
  });

  it('el Proyecto Final exige Programación Paralela e Introducción a la ingeniería de software', () => {
    expect(porCodigo.get('TDS-601').prerrequisitos).toEqual(['TDS-009', 'TDS-303']);
  });
});

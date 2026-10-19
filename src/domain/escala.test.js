import { describe, it, expect } from 'vitest';
import { escalaLetra } from './escala.js';

describe('escalaLetra', () => {
  it('90 es A y vale 4 puntos', () => {
    expect(escalaLetra(90)).toEqual({ letra: 'A', puntos: 4, aprobada: true });
  });

  it('81 es B', () => {
    expect(escalaLetra(81).letra).toBe('B');
  });

  it('79 es C', () => {
    expect(escalaLetra(79).letra).toBe('C');
  });

  it('70 es la nota mínima para aprobar', () => {
    expect(escalaLetra(70).aprobada).toBe(true);
  });

  it('69 está reprobada', () => {
    expect(escalaLetra(69).aprobada).toBe(false);
  });

  it('rechaza notas fuera de rango', () => {
    expect(() => escalaLetra(101)).toThrow(RangeError);
    expect(() => escalaLetra(-1)).toThrow(RangeError);
  });
});

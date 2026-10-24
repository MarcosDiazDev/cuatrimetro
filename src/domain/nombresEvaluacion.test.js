import { describe, it, expect } from 'vitest';
import { sugerirNombre } from './nombresEvaluacion.js';

describe('sugerirNombre', () => {
  it('numera según las evaluaciones del mismo tipo que ya hay', () => {
    expect(sugerirNombre('parcial', [])).toBe('Parcial 1');
    expect(sugerirNombre('parcial', [{ tipo: 'parcial' }])).toBe('Parcial 2');
    expect(sugerirNombre('práctica', [{ tipo: 'parcial' }, { tipo: 'práctica' }])).toBe(
      'Práctica 2',
    );
  });

  it('el final y el proyecto no llevan número la primera vez', () => {
    expect(sugerirNombre('final', [])).toBe('Final');
    expect(sugerirNombre('proyecto', [])).toBe('Proyecto');
    expect(sugerirNombre('final', [{ tipo: 'final' }])).toBe('Final 2');
  });

  it('usa la etiqueta con tilde de asignaciones y prácticas', () => {
    expect(sugerirNombre('asignación', [])).toBe('Asignación 1');
  });

  it('devuelve texto vacío si el tipo no es válido o falta', () => {
    expect(sugerirNombre('', [])).toBe('');
    expect(sugerirNombre('examen raro', [])).toBe('');
    expect(sugerirNombre(undefined)).toBe('');
  });
});

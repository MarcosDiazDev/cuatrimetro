import { describe, it, expect } from 'vitest';
import { modoExamen, ritmoNecesario } from './examen.js';

describe('ritmoNecesario', () => {
  it('con 20 asegurados y 70 por jugar: 90 pide el 100%, 80 el 86% y 70 el 71%', () => {
    expect(ritmoNecesario(20, 70, 90)).toMatchObject({ estado: 'alcanzable', porcentaje: 1 });
    expect(ritmoNecesario(20, 70, 80).porcentaje).toBeCloseTo(60 / 70, 10);
    expect(ritmoNecesario(20, 70, 70).porcentaje).toBeCloseTo(50 / 70, 10);
  });

  it('dice «asegurado» cuando lo ya ganado alcanza el objetivo', () => {
    expect(ritmoNecesario(75, 25, 70)).toEqual({
      estado: 'asegurado',
      necesario: 0,
      porcentaje: 0,
    });
  });

  it('dice «imposible» cuando ni con todo lo que queda se llega', () => {
    expect(ritmoNecesario(20, 70, 95)).toEqual({
      estado: 'imposible',
      necesario: null,
      porcentaje: null,
    });
  });
});

describe('modoExamen', () => {
  const resumen = { asegurados: 20, restantes: 70 };

  it('calcula los puntos a sacar en un examen de 10 para cada objetivo', () => {
    const para80 = modoExamen(resumen, 10, 80);
    expect(para80.estado).toBe('alcanzable');
    expect(para80.puntosEnExamen).toBeCloseTo(8.571, 3);
    expect(modoExamen(resumen, 10, 90).puntosEnExamen).toBe(10);
  });

  it('un objetivo asegurado no pide nada en el examen', () => {
    expect(modoExamen({ asegurados: 75, restantes: 25 }, 10, 70)).toMatchObject({
      estado: 'asegurado',
      puntosEnExamen: 0,
    });
  });

  it('un objetivo imposible no da puntos', () => {
    expect(modoExamen(resumen, 10, 95)).toMatchObject({
      estado: 'imposible',
      puntosEnExamen: null,
    });
  });

  it('rechaza un examen que no vale nada, que vale más de lo que queda o que no es número', () => {
    for (const puntos of [0, -5, 71, Number.NaN]) {
      expect(modoExamen(resumen, puntos, 80).estado, `puntos ${puntos}`).toBe('invalido');
    }
  });

  it('un examen que vale todo lo que queda es válido', () => {
    expect(modoExamen(resumen, 70, 80).estado).toBe('alcanzable');
  });
});

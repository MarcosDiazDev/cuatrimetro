// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import pensum from '../../data/pensum.json';
import { resumenPromedios } from '../../domain/promedios.js';
import { ResumenPromedios } from './ResumenPromedios.jsx';

const { materias } = pensum;

const aprobada = (codigo, nota, cuatrimestre = '2026-1') => ({
  codigo,
  estado: 'aprobada',
  notaFinal: nota,
  cuatrimestreCursado: cuatrimestre,
});

const enCurso = (codigo, cuatrimestre, evaluaciones = []) => ({
  codigo,
  estado: 'en curso',
  notaFinal: null,
  cuatrimestreCursado: cuatrimestre,
  evaluaciones,
});

const CUATRO_A = [
  aprobada('TI-101', 100),
  aprobada('TDS-001', 100),
  aprobada('HIS-101', 100),
  aprobada('ESP-101', 100),
];

const CUATRO_B = [
  aprobada('TI-101', 85),
  aprobada('TDS-001', 85),
  aprobada('HIS-101', 85),
  aprobada('ESP-101', 85),
];

const CUATRO_C = [
  aprobada('TI-101', 75),
  aprobada('TDS-001', 75),
  aprobada('HIS-101', 75),
  aprobada('ESP-101', 75),
];

function montar(cursadas = CUATRO_A, props = {}, opciones = {}) {
  render(
    <ResumenPromedios
      resumenPromedios={resumenPromedios(cursadas, materias, opciones)}
      {...props}
    />,
  );
  return userEvent.setup();
}

const region = () => screen.getByRole('region', { name: 'Promedios y guardián de la beca' });

afterEach(cleanup);

describe('ResumenPromedios: resumen y cuatrimestres', () => {
  it('resume promedio, GPA, notify y margen', () => {
    montar();

    expect(screen.getByText('0/3')).toBeTruthy();
    expect(screen.getAllByText('100.0').length).toBeGreaterThan(0);
    expect(screen.getAllByText('4.00').length).toBeGreaterThan(0);
    expect(screen.getAllByText('+0.20').length).toBeGreaterThan(0);
  });

  it('muestra el detalle por cuatrimestre y el acumulado', () => {
    montar();

    expect(screen.getByRole('heading', { name: 'Por cuatrimestre' })).toBeTruthy();
    expect(screen.getByText('Ene–Abr 2026')).toBeTruthy();
    expect(screen.getByText(/Acumulado/)).toBeTruthy();
    expect(screen.getByText('El acumulado final solo incluye materias cerradas.')).toBeTruthy();
    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
    expect(screen.queryByLabelText('Notify')).toBeNull();
  });

  it('sin materias calificadas invita a marcar la primera', () => {
    montar([]);

    expect(screen.getByText('Sin materias calificadas aún')).toBeTruthy();
    expect(
      screen.getByText('Marca tus primeras materias con nota para ver tus promedios.'),
    ).toBeTruthy();
  });
});

describe('ResumenPromedios: GPA en vivo y notify', () => {
  it('muestra la lectura final y la lectura en vivo por separado', () => {
    montar([
      aprobada('TI-101', 100),
      enCurso('TDS-001', '2026-2', [
        { id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 24 },
      ]),
    ]);

    expect(screen.getByText('GPA con notas finales')).toBeTruthy();
    expect(screen.getByText('En vivo')).toBeTruthy();
    expect(screen.getAllByText('90.0').length).toBeGreaterThan(0);
    expect(screen.getAllByText('3.50').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Cuatrimestre en curso')).toBeTruthy();
    expect(screen.getByText(/Las materias en curso todavía pueden mover/)).toBeTruthy();
  });

  it('usa el umbral de notify recibido por props', () => {
    montar(CUATRO_B, { umbralNotify: 80 }, { umbralNotify: 80 });

    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
    expect(
      screen.getByText(
        'Cuatrimestre cerrado con promedio < 80 genera notify. Con 3 se pierde la beca.',
      ),
    ).toBeTruthy();
  });

  it('marca notify en un cuatrimestre cerrado bajo el umbral', () => {
    montar(CUATRO_B, { umbralNotify: 90 }, { umbralNotify: 90 });

    expect(screen.getByText('1 de 3 notify')).toBeTruthy();
    expect(screen.getByLabelText('Notify')).toBeTruthy();
    expect(
      screen.getByText(
        'Cuatrimestre cerrado con promedio < 90 genera notify. Con 3 se pierde la beca.',
      ),
    ).toBeTruthy();
  });

  it('no marca notify mientras el cuatrimestre sigue abierto', () => {
    const abierta = [
      aprobada('TI-101', 85),
      enCurso('TDS-001', '2026-1', [
        { id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 },
      ]),
    ];
    montar(abierta, { umbralNotify: 88 }, { umbralNotify: 88 });

    expect(screen.getByLabelText('Cuatrimestre en curso')).toBeTruthy();
    expect(screen.getByLabelText('Cuatrimestre en riesgo')).toBeTruthy();
    expect(screen.queryByLabelText('Notify')).toBeNull();
    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
  });
});

describe('ResumenPromedios: guardián de la beca', () => {
  it('protege la beca cuando el GPA alcanza el mínimo', () => {
    montar();

    expect(screen.getByText('Beca protegida')).toBeTruthy();
    expect(screen.queryByText('Créditos en A para volver')).toBeNull();
  });

  it('calcula los créditos en A que faltan cuando el GPA está bajo', () => {
    montar(CUATRO_C);

    expect(screen.getByText('Créditos en A para volver')).toBeTruthy();
    expect(screen.getAllByText('-1.80').length).toBeGreaterThan(0);
    expect(screen.queryByText('Beca protegida')).toBeNull();
  });
});

describe('ResumenPromedios: simulador «¿y si?»', () => {
  it('proyecta el GPA al añadir una materia hipotética y la quita', async () => {
    const usuario = montar(CUATRO_B);

    const creditos = screen.getByLabelText('Créditos de la materia hipotética');
    await usuario.clear(creditos);
    await usuario.type(creditos, '4');
    await usuario.selectOptions(screen.getByLabelText('Letra de la materia hipotética'), 'A');
    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));

    expect(screen.getByText('4 créditos en A')).toBeTruthy();
    expect(screen.getByText('GPA proyectado').parentElement.textContent).toMatch('3.21');

    await usuario.click(screen.getByRole('button', { name: 'Quitar hipótesis 1' }));
    expect(screen.queryByText('GPA proyectado')).toBeNull();
    expect(screen.queryByText('4 créditos en A')).toBeNull();
  });

  it('acumula varias hipótesis y las limpia de una vez', async () => {
    const usuario = montar(CUATRO_B);

    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));
    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));
    expect(screen.getByText('GPA proyectado')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Quitar hipótesis/ })).toHaveLength(2);

    await usuario.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(screen.queryByText('GPA proyectado')).toBeNull();
  });

  it('no añade hipótesis con créditos inválidos', async () => {
    const usuario = montar(CUATRO_B);

    const creditos = screen.getByLabelText('Créditos de la materia hipotética');
    await usuario.clear(creditos);
    await usuario.type(creditos, '0');
    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));

    expect(screen.queryByText('GPA proyectado')).toBeNull();
  });
});

describe('ResumenPromedios: accesibilidad', () => {
  it('mantiene el detalle visible dentro de la región', () => {
    montar();

    expect(within(region()).getByRole('heading', { name: 'Por cuatrimestre' })).toBeTruthy();
    expect(within(region()).getByRole('heading', { name: 'Guardián de la beca' })).toBeTruthy();
    expect(within(region()).getByRole('heading', { name: 'Simulador «¿y si?»' })).toBeTruthy();
  });
});

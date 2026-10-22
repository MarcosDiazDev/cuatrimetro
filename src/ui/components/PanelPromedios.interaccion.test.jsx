// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import pensum from '../../data/pensum.json';
import { resumenPromedios } from '../../domain/promedios.js';
import { PanelPromedios } from './PanelPromedios.jsx';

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
    <PanelPromedios resumenPromedios={resumenPromedios(cursadas, materias, opciones)} {...props} />,
  );
  return userEvent.setup();
}

const toggle = () => screen.getByRole('button', { name: /Promedios y beca/ });

async function abrir(usuario) {
  await usuario.click(toggle());
}

afterEach(cleanup);

describe('PanelPromedios: cabecera y cuatrimestres', () => {
  it('resume promedio, GPA, notify y margen en la cabecera', () => {
    montar();

    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(toggle().textContent).toMatch('100.0');
    expect(toggle().textContent).toMatch('4.00');
    expect(toggle().textContent).toMatch('0/3');
    expect(toggle().textContent).toMatch('+0.20');
  });

  it('abre el detalle por cuatrimestre y el acumulado', async () => {
    const usuario = montar();
    await abrir(usuario);

    expect(screen.getByRole('heading', { name: 'Por cuatrimestre' })).toBeTruthy();
    expect(screen.getByText('2026-1')).toBeTruthy();
    expect(screen.getByText('Acumulado')).toBeTruthy();
    expect(screen.getByText('Incluye lo evaluado de las materias en curso.')).toBeTruthy();
    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
    expect(screen.queryByLabelText('Notify')).toBeNull();
  });

  it('sin materias calificadas invita a marcar la primera', async () => {
    const usuario = montar([]);

    expect(toggle().textContent).toMatch('Sin materias calificadas aún');
    await abrir(usuario);
    expect(
      screen.getByText('Marca tus primeras materias con nota para ver tus promedios.'),
    ).toBeTruthy();
  });
});

describe('PanelPromedios: GPA en vivo y notify', () => {
  it('suma la nota actual de una materia en curso al promedio y al GPA', async () => {
    const usuario = montar([
      aprobada('TI-101', 100),
      enCurso('TDS-001', '2026-2', [
        { id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 24 },
      ]),
    ]);

    expect(toggle().textContent).toMatch('90.0');
    expect(toggle().textContent).toMatch('3.50');

    await abrir(usuario);
    expect(screen.getByLabelText('Cuatrimestre en curso')).toBeTruthy();
  });

  it('usa el umbral de notify recibido por props', async () => {
    const usuario = montar(CUATRO_B, { umbralNotify: 80 }, { umbralNotify: 80 });
    await abrir(usuario);

    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
    expect(
      screen.getByText(
        'Cuatrimestre cerrado con promedio < 80 genera notify. Con 3 se pierde la beca.',
      ),
    ).toBeTruthy();
  });

  it('marca notify en un cuatrimestre cerrado bajo el umbral', async () => {
    const usuario = montar(CUATRO_B, { umbralNotify: 90 }, { umbralNotify: 90 });
    await abrir(usuario);

    expect(screen.getByText('1 de 3 notify')).toBeTruthy();
    expect(screen.getByLabelText('Notify')).toBeTruthy();
    expect(
      screen.getByText(
        'Cuatrimestre cerrado con promedio < 90 genera notify. Con 3 se pierde la beca.',
      ),
    ).toBeTruthy();
  });

  it('no marca notify mientras el cuatrimestre sigue abierto', async () => {
    const abierta = [
      aprobada('TI-101', 85),
      enCurso('TDS-001', '2026-1', [
        { id: 'e1', periodo: 1, tipo: 'parcial', posibles: 30, obtenidos: 15 },
      ]),
    ];
    const usuario = montar(abierta, { umbralNotify: 88 }, { umbralNotify: 88 });
    await abrir(usuario);

    expect(screen.getByLabelText('Cuatrimestre en curso')).toBeTruthy();
    expect(screen.queryByLabelText('Notify')).toBeNull();
    expect(screen.getByText('0 de 3 notify')).toBeTruthy();
  });
});

describe('PanelPromedios: guardián de la beca', () => {
  it('protege la beca cuando el GPA alcanza el mínimo', async () => {
    const usuario = montar();
    await abrir(usuario);

    expect(screen.getByText('Beca protegida')).toBeTruthy();
    expect(screen.queryByText('Créditos en A para volver')).toBeNull();
  });

  it('calcula los créditos en A que faltan cuando el GPA está bajo', async () => {
    const usuario = montar(CUATRO_C);
    await abrir(usuario);

    expect(screen.getByText('Créditos en A para volver')).toBeTruthy();
    expect(toggle().textContent).toMatch('-1.80');
    expect(screen.queryByText('Beca protegida')).toBeNull();
  });
});

describe('PanelPromedios: simulador «¿y si?»', () => {
  it('proyecta el GPA al añadir una materia hipotética y la quita', async () => {
    const usuario = montar(CUATRO_B);
    await abrir(usuario);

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
    await abrir(usuario);

    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));
    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));
    expect(screen.getByText('GPA proyectado')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Quitar hipótesis/ })).toHaveLength(2);

    await usuario.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(screen.queryByText('GPA proyectado')).toBeNull();
  });

  it('no añade hipótesis con créditos inválidos', async () => {
    const usuario = montar(CUATRO_B);
    await abrir(usuario);

    const creditos = screen.getByLabelText('Créditos de la materia hipotética');
    await usuario.clear(creditos);
    await usuario.type(creditos, '0');
    await usuario.click(screen.getByRole('button', { name: '+ Añadir' }));

    expect(screen.queryByText('GPA proyectado')).toBeNull();
  });
});

describe('PanelPromedios: accesibilidad', () => {
  it('el cuerpo solo existe cuando el panel está abierto', async () => {
    const usuario = montar();
    expect(screen.queryByRole('heading', { name: 'Por cuatrimestre' })).toBeNull();

    await abrir(usuario);
    const region = screen.getByRole('region', { name: 'Promedios y guardián de la beca' });
    expect(within(region).getByRole('heading', { name: 'Guardián de la beca' })).toBeTruthy();

    await usuario.click(toggle());
    expect(screen.queryByRole('heading', { name: 'Por cuatrimestre' })).toBeNull();
  });
});

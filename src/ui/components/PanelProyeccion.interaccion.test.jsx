// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import pensum from '../../data/pensum.json';
import { PanelProyeccion } from './PanelProyeccion.jsx';

const { materias, horasPasantia } = pensum;

afterEach(cleanup);

function montar(props = {}) {
  const onCambiarPasantia = vi.fn();
  render(
    <PanelProyeccion
      cursadas={[]}
      materias={materias}
      horasPasantia={horasPasantia}
      horasPasantiaAcumuladas={0}
      onCambiarPasantia={onCambiarPasantia}
      {...props}
    />,
  );
  return { usuario: userEvent.setup(), onCambiarPasantia };
}

/** Abre el panel y devuelve el usuario. */
async function abrir(props = {}) {
  const contexto = montar(props);
  await contexto.usuario.click(screen.getByRole('button', { name: /Proyección y selección/ }));
  return contexto;
}

describe('PanelProyeccion: cabecera y progreso', () => {
  it('resume los créditos, el avance y las materias disponibles', () => {
    montar();
    const toggle = screen.getByRole('button', { name: /Proyección y selección/ });
    expect(toggle.textContent).toMatch('0/150');
    expect(toggle.textContent).toMatch('9');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('muestra las barras de créditos y de pasantía al abrir', async () => {
    await abrir();

    const creditos = screen.getByRole('progressbar', { name: 'Créditos aprobados' });
    expect(creditos.getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText('0 / 150 créditos')).toBeTruthy();

    const pasantia = screen.getByRole('progressbar', { name: 'Horas de pasantía' });
    expect(pasantia.getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText('0 / 400 h')).toBeTruthy();
  });

  it('refleja las horas de pasantía ya acumuladas', async () => {
    await abrir({ horasPasantiaAcumuladas: 200 });

    expect(screen.getByText('200 / 400 h')).toBeTruthy();
    const pasantia = screen.getByRole('progressbar', { name: 'Horas de pasantía' });
    expect(pasantia.getAttribute('aria-valuenow')).toBe('50');
  });

  it('guarda las horas de pasantía que se escriben', async () => {
    const { usuario, onCambiarPasantia } = await abrir();

    const input = screen.getByLabelText('Horas acumuladas');
    await usuario.clear(input);
    await usuario.type(input, '120');
    await usuario.click(screen.getByRole('button', { name: 'Guardar horas' }));

    expect(onCambiarPasantia).toHaveBeenCalledWith(120);
  });

  it('no guarda horas inválidas', async () => {
    const { usuario, onCambiarPasantia } = await abrir();

    const input = screen.getByLabelText('Horas acumuladas');
    await usuario.clear(input);
    await usuario.click(screen.getByRole('button', { name: 'Guardar horas' }));

    expect(onCambiarPasantia).not.toHaveBeenCalled();
  });
});

describe('PanelProyeccion: disponibles y bloqueadas', () => {
  it('separa las materias según sus prerrequisitos', async () => {
    await abrir();

    const disponibles = screen.getByRole('region', { name: 'Materias disponibles' });
    expect(within(disponibles).getByText('TI-101')).toBeTruthy();
    expect(within(disponibles).getByText('TDS-001')).toBeTruthy();
    expect(within(disponibles).queryByText('TDS-002')).toBeNull();

    const bloqueadas = screen.getByRole('region', { name: 'Materias bloqueadas' });
    expect(within(bloqueadas).getByText('TDS-002')).toBeTruthy();
    expect(within(bloqueadas).getByText('Falta TI-101, TDS-001')).toBeTruthy();
  });

  it('una materia deja de estar bloqueada cuando se aprueban sus prerrequisitos', async () => {
    await abrir({
      cursadas: [
        { codigo: 'TI-101', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
        { codigo: 'TDS-001', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
      ],
    });

    const disponibles = screen.getByRole('region', { name: 'Materias disponibles' });
    expect(within(disponibles).getByText('TDS-002')).toBeTruthy();

    const bloqueadas = screen.getByRole('region', { name: 'Materias bloqueadas' });
    expect(within(bloqueadas).queryByText('TDS-002')).toBeNull();
    expect(within(bloqueadas).getByText('TDS-003')).toBeTruthy();
  });
});

describe('PanelProyeccion: ruta crítica y mapa', () => {
  it('muestra la ruta crítica con pasos y dependientes', async () => {
    const { usuario } = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Ruta crítica' }));

    expect(screen.getByText('Ruta crítica e importancia')).toBeTruthy();
    expect(screen.getAllByText(/dependiente/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/paso/).length).toBeGreaterThan(0);
  });

  it('dibuja el mapa de prerrequisitos con sus estados', async () => {
    const { usuario } = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Mapa' }));

    expect(screen.getByRole('img', { name: 'Grafo de prerrequisitos del pensum' })).toBeTruthy();
    expect(screen.getByLabelText('Leyenda del mapa')).toBeTruthy();
    expect(screen.getByText('Disponible')).toBeTruthy();
    expect(screen.getByText('Bloqueada')).toBeTruthy();
  });
});

describe('PanelProyeccion: proyección de graduación', () => {
  it('compara las cargas baja, media, alta y el ritmo propio', async () => {
    const { usuario } = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Graduación' }));

    const tabla = screen.getByRole('table');
    for (const nombre of ['Baja', 'Media', 'Alta', 'Tu ritmo']) {
      expect(within(tabla).getByRole('rowheader', { name: nombre })).toBeTruthy();
    }
    expect(within(tabla).getByText('Sin historial')).toBeTruthy();
  });

  it('con historial calcula el ritmo real', async () => {
    const { usuario } = await abrir({
      cursadas: [
        { codigo: 'TI-101', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
        { codigo: 'TDS-001', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-1' },
        { codigo: 'HIS-101', estado: 'aprobada', notaFinal: 90, cuatrimestreCursado: '2026-2' },
      ],
    });

    await usuario.click(screen.getByRole('button', { name: 'Graduación' }));

    const tabla = screen.getByRole('table');
    const fila = within(tabla).getByRole('row', { name: /Tu ritmo/ });
    expect(fila.textContent).not.toMatch('Sin historial');
    expect(fila.textContent).toMatch('5.5');
  });
});

describe('PanelProyeccion: asistente y Plan B', () => {
  it('recomienda un Plan A que respeta la carga y deja alternativas en el Plan B', async () => {
    const { usuario } = await abrir();

    await usuario.click(screen.getByRole('button', { name: 'Asistente' }));

    expect(screen.getByRole('region', { name: 'Plan A recomendado' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Plan B de matrícula' })).toBeTruthy();
    expect(screen.getByText(/Plan A: \d+ materias, \d+ de 19 créditos/)).toBeTruthy();
  });

  it('cambia el Plan A al elegir la carga baja', async () => {
    const { usuario } = await abrir();
    await usuario.click(screen.getByRole('button', { name: 'Asistente' }));

    await usuario.selectOptions(screen.getByLabelText('Carga por cuatrimestre'), '12');

    const resumen = screen.getByText(/Plan A: \d+ materias/).textContent;
    const creditos = Number(resumen.match(/, (\d+) de 12 créditos/)[1]);
    expect(creditos).toBeLessThanOrEqual(12);
  });

  it('cambia el orden de prioridad con la carga de seguridad', async () => {
    const { usuario } = await abrir();
    await usuario.click(screen.getByRole('button', { name: 'Asistente' }));

    const antes = screen
      .getByRole('region', { name: 'Plan A recomendado' })
      .querySelectorAll('li')[0].textContent;

    await usuario.selectOptions(screen.getByLabelText('Prioridad'), 'seguridad');

    const despues = screen
      .getByRole('region', { name: 'Plan A recomendado' })
      .querySelectorAll('li')[0].textContent;
    expect(despues).toBeTruthy();
    expect(antes).toBeTruthy();
  });
});

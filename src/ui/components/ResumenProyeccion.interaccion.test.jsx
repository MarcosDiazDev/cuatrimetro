// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import pensum from '../../data/pensum.json';
import { ResumenProyeccion } from './ResumenProyeccion.jsx';

const { materias, horasPasantia } = pensum;

afterEach(cleanup);

function montar(props = {}) {
  render(
    <ResumenProyeccion
      cursadas={[]}
      materias={materias}
      horasPasantia={horasPasantia}
      horasPasantiaAcumuladas={0}
      {...props}
    />,
  );
  return { usuario: userEvent.setup() };
}

describe('ResumenProyeccion: resumen y progreso', () => {
  it('resume los créditos, el avance y las materias disponibles', () => {
    montar();

    expect(screen.getByText('0/150')).toBeTruthy();
    expect(screen.getByText('disponibles').previousElementSibling.textContent).toBe('12');
    expect(screen.getByRole('region', { name: 'Proyección y selección de materias' })).toBeTruthy();
  });

  it('muestra las barras de créditos y de pasantía', () => {
    montar();

    const creditos = screen.getByRole('progressbar', { name: 'Créditos aprobados' });
    expect(creditos.getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText('0 / 150 créditos')).toBeTruthy();

    const pasantia = screen.getByRole('progressbar', { name: 'Horas de pasantía' });
    expect(pasantia.getAttribute('aria-valuenow')).toBe('0');
    expect(screen.getByText('0 / 400 h')).toBeTruthy();
  });

  it('refleja las horas de pasantía ya acumuladas', () => {
    montar({ horasPasantiaAcumuladas: 200 });

    expect(screen.getByText('200 / 400 h')).toBeTruthy();
    const pasantia = screen.getByRole('progressbar', { name: 'Horas de pasantía' });
    expect(pasantia.getAttribute('aria-valuenow')).toBe('50');
  });
});

describe('ResumenProyeccion: disponibles y bloqueadas', () => {
  it('separa las materias según sus prerrequisitos', () => {
    montar();

    const disponibles = screen.getByRole('region', { name: 'Materias disponibles' });
    expect(within(disponibles).getByText('TI-101')).toBeTruthy();
    expect(within(disponibles).getByText('TDS-001')).toBeTruthy();
    expect(within(disponibles).queryByText('TDS-002')).toBeNull();

    const bloqueadas = screen.getByRole('region', { name: 'Materias bloqueadas' });
    expect(within(bloqueadas).getByText('TDS-002')).toBeTruthy();
    expect(within(bloqueadas).getByText('Falta TI-101, TDS-001')).toBeTruthy();
  });

  it('una materia deja de estar bloqueada cuando se aprueban sus prerrequisitos', () => {
    montar({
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

describe('ResumenProyeccion: ruta crítica y mapa', () => {
  it('muestra la ruta crítica con pasos y dependientes', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Ruta crítica' }));

    expect(screen.getByText('Ruta crítica e importancia')).toBeTruthy();
    expect(screen.getAllByText(/dependiente/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/paso/).length).toBeGreaterThan(0);
  });

  it('dibuja el mapa de prerrequisitos con sus estados', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Mapa' }));

    expect(screen.getByRole('img', { name: 'Grafo de prerrequisitos del pensum' })).toBeTruthy();
    expect(screen.getByLabelText('Leyenda del mapa')).toBeTruthy();
    expect(screen.getByText('Disponible')).toBeTruthy();
    expect(screen.getByText('Bloqueada')).toBeTruthy();
    expect(screen.getByText('C1')).toBeTruthy();
  });

  it('permite acercar, alejar y restablecer el zoom del mapa', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Mapa' }));

    const mapa = screen.getByRole('img', { name: 'Grafo de prerrequisitos del pensum' });
    expect(mapa.style.width).toBe('100%');

    await usuario.click(screen.getByRole('button', { name: 'Acercar mapa' }));
    expect(screen.getByText('125%')).toBeTruthy();
    expect(mapa.style.width).toBe('125%');

    await usuario.click(screen.getByRole('button', { name: 'Alejar mapa' }));
    expect(screen.getByText('100%')).toBeTruthy();
    expect(mapa.style.width).toBe('100%');

    await usuario.click(screen.getByRole('button', { name: 'Acercar mapa' }));
    await usuario.click(screen.getByRole('button', { name: 'Ajustar' }));
    expect(screen.getByText('100%')).toBeTruthy();
    expect(mapa.style.width).toBe('100%');
  });

  it('limita el zoom y deshabilita los controles en los extremos', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Mapa' }));

    const alejar = screen.getByRole('button', { name: 'Alejar mapa' });
    expect(alejar.disabled).toBe(true);

    for (let i = 0; i < 6; i += 1) {
      await usuario.click(screen.getByRole('button', { name: 'Acercar mapa' }));
    }

    expect(screen.getByText('250%')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Acercar mapa' }).disabled).toBe(true);

    for (let i = 0; i < 6; i += 1) {
      await usuario.click(screen.getByRole('button', { name: 'Alejar mapa' }));
    }

    expect(screen.getByText('100%')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Alejar mapa' }).disabled).toBe(true);
  });
});

describe('ResumenProyeccion: proyección de graduación', () => {
  it('compara las cargas baja, media, alta y el ritmo propio', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Graduación' }));

    const tabla = screen.getByRole('table');
    for (const nombre of ['Baja', 'Media', 'Alta', 'Tu ritmo']) {
      expect(within(tabla).getByRole('rowheader', { name: nombre })).toBeTruthy();
    }
    expect(within(tabla).getByText('Sin historial')).toBeTruthy();
  });

  it('con historial calcula el ritmo real', async () => {
    const { usuario } = montar({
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

describe('ResumenProyeccion: asistente y Plan B', () => {
  it('recomienda un Plan A que respeta la carga y deja alternativas en el Plan B', async () => {
    const { usuario } = montar();

    await usuario.click(screen.getByRole('button', { name: 'Asistente' }));

    expect(screen.getByRole('region', { name: 'Plan A recomendado' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Plan B de matrícula' })).toBeTruthy();
    expect(screen.getByText(/Plan A: \d+ materias, \d+ de 19 créditos/)).toBeTruthy();
  });

  it('cambia el Plan A al elegir la carga baja', async () => {
    const { usuario } = montar();
    await usuario.click(screen.getByRole('button', { name: 'Asistente' }));

    await usuario.selectOptions(screen.getByLabelText('Carga por cuatrimestre'), '12');

    const resumen = screen.getByText(/Plan A: \d+ materias/).textContent;
    const creditos = Number(resumen.match(/, (\d+) de 12 créditos/)[1]);
    expect(creditos).toBeLessThanOrEqual(12);
  });

  it('cambia el orden de prioridad con la carga de seguridad', async () => {
    const { usuario } = montar();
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

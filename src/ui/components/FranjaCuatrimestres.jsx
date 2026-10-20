import { idPanelCuatrimestre, idPestana } from './idsCuatrimestre.js';
import estilos from './FranjaCuatrimestres.module.css';

/**
 * Franja de cuatrimestres para elegir cuál ver. Implementa el patrón de
 * pestañas accesibles: `role="tablist"`, una pestaña por cuatrimestre con su
 * barra de avance, flechas del teclado para moverse y la selección automática.
 * Solo esta franja se desplaza de lado; el panel de materias no.
 * @param {{
 *   cuatrimestres: Array<{
 *     cuatrimestre: number,
 *     resumen: { aprobados: number, enCurso: number, total: number },
 *     promedioInfo?: { promedio: number | null, gpa: number | null, notify: boolean } | null,
 *   }>,
 *   activo: number | null,
 *   onElegir: (numero: number) => void
 * }} props
 */
export function FranjaCuatrimestres({ cuatrimestres, activo, onElegir }) {
  const alTeclear = (evento, indice) => {
    const ultimo = cuatrimestres.length - 1;
    let destino = null;
    if (evento.key === 'ArrowRight') destino = indice === ultimo ? 0 : indice + 1;
    else if (evento.key === 'ArrowLeft') destino = indice === 0 ? ultimo : indice - 1;
    else if (evento.key === 'Home') destino = 0;
    else if (evento.key === 'End') destino = ultimo;
    if (destino === null) return;

    evento.preventDefault();
    onElegir(cuatrimestres[destino].cuatrimestre);
    const botones = evento.currentTarget.parentElement.children;
    const siguiente = botones[destino];
    siguiente.focus();
    // jsdom no implementa scrollIntoView; en el navegador mantiene la chip a la vista.
    siguiente.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <div className={estilos.franja}>
      <div role="tablist" aria-label="Cuatrimestres" className={estilos.lista}>
        {cuatrimestres.map(({ cuatrimestre, resumen, promedioInfo }, indice) => {
          const seleccionado = activo === cuatrimestre;
          const completo = resumen.total > 0 && resumen.aprobados >= resumen.total;
          const textoEstado =
            resumen.enCurso > 0 ? 'En curso' : completo ? 'Completado' : 'Pendiente';
          const porcentaje =
            resumen.total === 0 ? 0 : Math.round((resumen.aprobados / resumen.total) * 100);
          const notify = promedioInfo?.notify ?? false;
          return (
            <button
              key={cuatrimestre}
              type="button"
              role="tab"
              id={idPestana(cuatrimestre)}
              aria-controls={idPanelCuatrimestre}
              aria-selected={seleccionado}
              aria-label={`Cuatrimestre ${cuatrimestre}: ${resumen.aprobados} de ${resumen.total} créditos aprobados, ${textoEstado}${notify ? ', notify' : ''}`}
              tabIndex={seleccionado ? 0 : -1}
              className={`${estilos.chip} ${seleccionado ? estilos.seleccionado : ''} ${notify ? estilos.chipNotify : ''}`}
              onClick={() => onElegir(cuatrimestre)}
              onKeyDown={(evento) => alTeclear(evento, indice)}
            >
              <span className={estilos.tituloChip}>
                <span className={estilos.numeroChip}>C{cuatrimestre}</span>
                <span className={estilos.barraChip} aria-hidden="true">
                  <span className={estilos.rellenoChip} style={{ width: `${porcentaje}%` }} />
                </span>
                <span className={estilos.creditosChip}>
                  {resumen.aprobados}/{resumen.total}
                </span>
                {notify && (
                  <span className={estilos.dotNotify} aria-hidden="true" />
                )}
              </span>
              <span className={estilos.estadoChip}>{textoEstado}</span>
              {promedioInfo?.promedio !== null && promedioInfo?.promedio !== undefined && (
                <span className={estilos.promedioChip}>
                  {promedioInfo.promedio.toFixed(1)}{' '}
                  <span className={estilos.gpaChip}>GPA {promedioInfo.gpa?.toFixed(2) ?? '—'}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

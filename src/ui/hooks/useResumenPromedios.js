import { useMemo } from 'react';
import pensum from '../../data/pensum.json';
import { MAXIMO_NOTIFY, resumenPromedios } from '../../domain/promedios.js';
import { useExpediente } from '../../state/expedienteContext.js';

/**
 * Resume promedios, GPA y notify del expediente central. Compartido por el
 * pensum y la página de promedios para no repetir el cálculo.
 */
export function useResumenPromedios() {
  const { datos } = useExpediente();
  const umbralNotify = datos.configuracion.umbrales?.notify;

  return useMemo(
    () =>
      resumenPromedios(datos.materiasCursadas, pensum.materias, {
        umbralNotify,
        maximo: MAXIMO_NOTIFY,
      }),
    [datos.materiasCursadas, umbralNotify],
  );
}

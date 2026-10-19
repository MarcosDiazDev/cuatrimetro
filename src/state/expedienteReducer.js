import { crearExpedienteVacio } from '../storage/expediente.js';

/** Tipos de acción que entiende el reducer del expediente. */
export const ACCIONES = {
  MARCAR_MATERIA: 'MARCAR_MATERIA',
  ACTUALIZAR_MATERIA: 'ACTUALIZAR_MATERIA',
  QUITAR_MATERIA: 'QUITAR_MATERIA',
  ACTUALIZAR_UMBRALES: 'ACTUALIZAR_UMBRALES',
  ACTUALIZAR_TEMA: 'ACTUALIZAR_TEMA',
  REEMPLAZAR_EXPEDIENTE: 'REEMPLAZAR_EXPEDIENTE',
  REINICIAR: 'REINICIAR',
};

function exigirCodigo(codigo) {
  if (typeof codigo !== 'string' || codigo === '') {
    throw new Error('La materia necesita un código');
  }
}

/**
 * Reducer puro del expediente. Cada acción devuelve un expediente nuevo sin
 * tocar el anterior, así que se puede probar sin navegador ni React.
 * @param {object} estado el expediente actual
 * @param {object} accion una acción de `ACCIONES`
 */
export function expedienteReducer(estado, accion) {
  switch (accion.tipo) {
    case ACCIONES.MARCAR_MATERIA: {
      const { materia } = accion;
      exigirCodigo(materia?.codigo);
      const existe = estado.materiasCursadas.some((m) => m.codigo === materia.codigo);
      return {
        ...estado,
        materiasCursadas: existe
          ? estado.materiasCursadas.map((m) =>
              m.codigo === materia.codigo ? { ...m, ...materia } : m,
            )
          : [...estado.materiasCursadas, materia],
      };
    }
    case ACCIONES.ACTUALIZAR_MATERIA: {
      const { codigo, cambios } = accion;
      exigirCodigo(codigo);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo ? { ...m, ...cambios } : m,
        ),
      };
    }
    case ACCIONES.QUITAR_MATERIA: {
      const { codigo } = accion;
      exigirCodigo(codigo);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.filter((m) => m.codigo !== codigo),
      };
    }
    case ACCIONES.ACTUALIZAR_UMBRALES:
      return {
        ...estado,
        configuracion: {
          ...estado.configuracion,
          umbrales: { ...estado.configuracion.umbrales, ...accion.umbrales },
        },
      };
    case ACCIONES.ACTUALIZAR_TEMA:
      return {
        ...estado,
        configuracion: { ...estado.configuracion, tema: accion.tema },
      };
    case ACCIONES.REEMPLAZAR_EXPEDIENTE:
      return accion.expediente;
    case ACCIONES.REINICIAR:
      return crearExpedienteVacio();
    default:
      return estado;
  }
}

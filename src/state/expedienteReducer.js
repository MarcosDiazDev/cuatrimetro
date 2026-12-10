import { crearExpedienteVacio } from '../storage/expediente.js';

/** Tipos de acción que entiende el reducer del expediente. */
export const ACCIONES = {
  MARCAR_MATERIA: 'MARCAR_MATERIA',
  ACTUALIZAR_MATERIA: 'ACTUALIZAR_MATERIA',
  QUITAR_MATERIA: 'QUITAR_MATERIA',
  AGREGAR_EVALUACION: 'AGREGAR_EVALUACION',
  REGISTRAR_EVALUACION: 'REGISTRAR_EVALUACION',
  QUITAR_EVALUACION: 'QUITAR_EVALUACION',
  AGREGAR_SECCION: 'AGREGAR_SECCION',
  ACTUALIZAR_SECCION: 'ACTUALIZAR_SECCION',
  QUITAR_SECCION: 'QUITAR_SECCION',
  ELEGIR_SECCION: 'ELEGIR_SECCION',
  ACTUALIZAR_PLANTILLA: 'ACTUALIZAR_PLANTILLA',
  ACTUALIZAR_UMBRALES: 'ACTUALIZAR_UMBRALES',
  ACTUALIZAR_PASANTIA: 'ACTUALIZAR_PASANTIA',
  ACTUALIZAR_TEMA: 'ACTUALIZAR_TEMA',
  REEMPLAZAR_EXPEDIENTE: 'REEMPLAZAR_EXPEDIENTE',
  REINICIAR: 'REINICIAR',
};

function exigirCodigo(codigo) {
  if (typeof codigo !== 'string' || codigo === '') {
    throw new Error('La materia necesita un código');
  }
}

function exigirSeccionId(seccionId) {
  if (typeof seccionId !== 'string' || seccionId === '') {
    throw new Error('La sección necesita un identificador');
  }
}

function exigirEvaluacionId(evaluacionId) {
  if (typeof evaluacionId !== 'string' || evaluacionId === '') {
    throw new Error('La evaluación necesita un identificador');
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
    case ACCIONES.AGREGAR_EVALUACION: {
      const { codigo, evaluacion } = accion;
      exigirCodigo(codigo);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo ? { ...m, evaluaciones: [...(m.evaluaciones ?? []), evaluacion] } : m,
        ),
      };
    }
    case ACCIONES.REGISTRAR_EVALUACION: {
      const { codigo, evaluacionId, obtenidos } = accion;
      exigirCodigo(codigo);
      exigirEvaluacionId(evaluacionId);
      if (typeof obtenidos !== 'number' || Number.isNaN(obtenidos) || obtenidos < 0) {
        throw new Error('Los puntos obtenidos deben ser un número de 0 en adelante');
      }
      const materia = estado.materiasCursadas.find((m) => m.codigo === codigo);
      const evaluacion = materia?.evaluaciones?.find((e) => e.id === evaluacionId);
      if (!evaluacion) {
        throw new Error(`La materia ${codigo} no tiene la evaluación ${evaluacionId}`);
      }
      if (obtenidos > evaluacion.posibles) {
        throw new Error('Los puntos obtenidos no pueden pasar de los posibles');
      }
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo
            ? {
                ...m,
                evaluaciones: m.evaluaciones.map((e) =>
                  e.id === evaluacionId ? { ...e, obtenidos } : e,
                ),
              }
            : m,
        ),
      };
    }
    case ACCIONES.QUITAR_EVALUACION: {
      const { codigo, evaluacionId } = accion;
      exigirCodigo(codigo);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo
            ? {
                ...m,
                evaluaciones: (m.evaluaciones ?? []).filter((e) => e.id !== evaluacionId),
              }
            : m,
        ),
      };
    }
    case ACCIONES.AGREGAR_SECCION: {
      const { codigo, seccion } = accion;
      exigirCodigo(codigo);
      exigirSeccionId(seccion?.id);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo
            ? {
                ...m,
                secciones: [...(m.secciones ?? []), seccion],
                seccionElegida: m.seccionElegida ?? seccion.id,
              }
            : m,
        ),
      };
    }
    case ACCIONES.ACTUALIZAR_SECCION: {
      const { codigo, seccionId, cambios } = accion;
      exigirCodigo(codigo);
      exigirSeccionId(seccionId);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo
            ? {
                ...m,
                secciones: (m.secciones ?? []).map((seccion) =>
                  seccion.id === seccionId ? { ...seccion, ...cambios, id: seccion.id } : seccion,
                ),
              }
            : m,
        ),
      };
    }
    case ACCIONES.QUITAR_SECCION: {
      const { codigo, seccionId } = accion;
      exigirCodigo(codigo);
      exigirSeccionId(seccionId);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo
            ? {
                ...m,
                secciones: (m.secciones ?? []).filter((seccion) => seccion.id !== seccionId),
                seccionElegida: m.seccionElegida === seccionId ? null : m.seccionElegida,
              }
            : m,
        ),
      };
    }
    case ACCIONES.ELEGIR_SECCION: {
      const { codigo, seccionId } = accion;
      exigirCodigo(codigo);
      if (seccionId !== null) exigirSeccionId(seccionId);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) => {
          if (m.codigo !== codigo) return m;
          if (
            seccionId !== null &&
            !(m.secciones ?? []).some((seccion) => seccion.id === seccionId)
          ) {
            throw new Error(`La materia ${codigo} no tiene la sección ${seccionId}`);
          }
          return { ...m, seccionElegida: seccionId };
        }),
      };
    }
    case ACCIONES.ACTUALIZAR_PLANTILLA: {
      const { codigo, plantilla } = accion;
      exigirCodigo(codigo);
      return {
        ...estado,
        materiasCursadas: estado.materiasCursadas.map((m) =>
          m.codigo === codigo ? { ...m, plantilla } : m,
        ),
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
    case ACCIONES.ACTUALIZAR_PASANTIA: {
      const horas = accion.horas;
      if (typeof horas !== 'number' || Number.isNaN(horas) || horas < 0) {
        throw new Error('Las horas de pasantía deben ser un número de 0 en adelante');
      }
      return {
        ...estado,
        configuracion: { ...estado.configuracion, pasantiaHorasAcumuladas: horas },
      };
    }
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

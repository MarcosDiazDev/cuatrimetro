/** Convierte el texto de un formulario en número; acepta coma decimal. */
function leerNumero(valor) {
  if (typeof valor === 'number') return valor;
  if (typeof valor !== 'string' || valor.trim() === '') return NaN;
  return Number(valor.trim().replace(',', '.'));
}

function validarRango(valor, etiqueta, minimo, maximo, errores, campo) {
  const numero = leerNumero(valor);
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) {
    errores[campo] = `${etiqueta} debe ser un número entre ${minimo} y ${maximo}.`;
    return null;
  }
  return numero;
}

/**
 * Valida y normaliza las reglas de la beca. Devuelve los errores por campo y,
 * si todo está bien, los umbrales listos para `ACTUALIZAR_UMBRALES`.
 * @param {{
 *   aprobar?: string | number,
 *   notify?: string | number,
 *   gpaBeca?: string | number,
 *   pisoMateria?: string | number,
 *   objetivos?: { a?: string | number, b?: string | number, c?: string | number },
 *   avisarPiso?: boolean,
 * }} formulario
 */
export function validarUmbrales(formulario = {}) {
  const errores = {};
  const aprobar = validarRango(
    formulario.aprobar,
    'La nota mínima para aprobar',
    0,
    100,
    errores,
    'aprobar',
  );
  const notify = validarRango(formulario.notify, 'El umbral de notify', 0, 100, errores, 'notify');
  const gpaBeca = validarRango(
    formulario.gpaBeca,
    'El GPA mínimo de la beca',
    0,
    4,
    errores,
    'gpaBeca',
  );
  const pisoMateria = validarRango(
    formulario.pisoMateria,
    'El piso personal',
    0,
    100,
    errores,
    'pisoMateria',
  );
  const a = validarRango(formulario.objetivos?.a, 'El objetivo A', 0, 100, errores, 'objetivoA');
  const b = validarRango(formulario.objetivos?.b, 'El objetivo B', 0, 100, errores, 'objetivoB');
  const c = validarRango(formulario.objetivos?.c, 'El objetivo C', 0, 100, errores, 'objetivoC');

  if (a !== null && b !== null && c !== null && !(a >= b && b >= c)) {
    errores.objetivos = 'Los objetivos deben ir de mayor a menor: A ≥ B ≥ C.';
  }

  if (Object.keys(errores).length > 0) {
    return { valida: false, errores, umbrales: null };
  }

  return {
    valida: true,
    errores,
    umbrales: {
      aprobar,
      notify,
      gpaBeca,
      pisoMateria,
      objetivos: { a, b, c },
      avisarPiso: Boolean(formulario.avisarPiso),
    },
  };
}

/**
 * Valida las horas de pasantía contra el total del pensum.
 * @param {string | number} valor
 * @param {number} total
 * @returns {string | null} mensaje de error, o null si son válidas
 */
export function validarPasantia(valor, total) {
  const horas = leerNumero(valor);
  if (!Number.isFinite(horas) || horas < 0 || horas > total) {
    return `Las horas deben ser un número entre 0 y ${total}.`;
  }
  return null;
}

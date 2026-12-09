import { parsear, serializar } from './expediente.js';

/** Nombre del archivo JSON que se descarga al exportar. */
export const NOMBRE_ARCHIVO = 'cuatrimetro-expediente.json';

/** Nombre del calendario que se descarga para importar en Google Calendar. */
export const NOMBRE_HORARIO = 'cuatrimetro-horario.ics';

/** El expediente convertido en el texto del archivo de exportación. */
export function textoExportacion(datos) {
  return serializar(datos);
}

/**
 * Descarga un texto como archivo en el navegador.
 * Recibe el navegador como parámetro, por eso las pruebas usan uno falso.
 * @param {string} texto contenido del archivo
 * @param {string} nombre nombre que tendrá el archivo
 * @param {string} tipo tipo MIME del archivo
 * @param {{ Blob: typeof Blob, URL: Pick<typeof URL, 'createObjectURL' | 'revokeObjectURL'>, document: Document }} [navegador]
 */
function descargarTexto(texto, nombre, tipo, navegador = globalThis) {
  const blob = new navegador.Blob([texto], { type: tipo });
  const url = navegador.URL.createObjectURL(blob);
  const enlace = navegador.document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  navegador.document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  navegador.URL.revokeObjectURL(url);
}

/** Descarga el expediente como JSON. */
export function descargar(texto, navegador = globalThis) {
  descargarTexto(texto, NOMBRE_ARCHIVO, 'application/json', navegador);
}

/** Descarga un calendario ICS para importarlo en Google Calendar. */
export function descargarHorario(texto, navegador = globalThis) {
  descargarTexto(texto, NOMBRE_HORARIO, 'text/calendar;charset=utf-8', navegador);
}

/**
 * Convierte un archivo elegido por el estudiante en un expediente válido y en
 * la versión actual. Lanza un error con mensaje claro si el archivo no sirve.
 * @param {File} archivo
 * @returns {Promise<object>} el expediente que traía el archivo
 */
export async function importarExpediente(archivo) {
  return parsear(await archivo.text());
}

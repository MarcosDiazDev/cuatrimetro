import { parsear, serializar } from './expediente.js';

/** Nombre del archivo JSON que se descarga al exportar. */
export const NOMBRE_ARCHIVO = 'cuatrimetro-expediente.json';

/** El expediente convertido en el texto del archivo de exportación. */
export function textoExportacion(datos) {
  return serializar(datos);
}

/**
 * Descarga un texto como archivo en el navegador.
 * Recibe el navegador como parámetro, por eso las pruebas usan uno falso.
 * @param {string} texto contenido del archivo
 * @param {{ Blob: typeof Blob, URL: Pick<typeof URL, 'createObjectURL' | 'revokeObjectURL'>, document: Document }} [navegador]
 */
export function descargar(texto, navegador = globalThis) {
  const blob = new navegador.Blob([texto], { type: 'application/json' });
  const url = navegador.URL.createObjectURL(blob);
  const enlace = navegador.document.createElement('a');
  enlace.href = url;
  enlace.download = NOMBRE_ARCHIVO;
  navegador.document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  navegador.URL.revokeObjectURL(url);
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

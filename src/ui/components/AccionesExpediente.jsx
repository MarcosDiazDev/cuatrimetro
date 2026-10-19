import { useRef } from 'react';
import estilos from './AccionesExpediente.module.css';

/**
 * Barra con las acciones sobre el expediente completo: exportarlo como archivo
 * JSON y importarlo desde un archivo. Si la importación falla, `error` se
 * muestra al lado de los botones.
 * @param {{ onExportar: () => void, onImportar: (archivo: File) => void, error?: string | null }} props
 */
export function AccionesExpediente({ onExportar, onImportar, error }) {
  const entrada = useRef(null);

  const elegirArchivo = (evento) => {
    const archivo = evento.target.files?.[0];
    // Se limpia el valor para que se pueda volver a elegir el mismo archivo.
    evento.target.value = '';
    if (archivo) onImportar(archivo);
  };

  return (
    <section className={estilos.barra} aria-label="Acciones del expediente">
      <button type="button" className={estilos.boton} onClick={onExportar}>
        Exportar JSON
      </button>
      <button type="button" className={estilos.boton} onClick={() => entrada.current?.click()}>
        Importar JSON
      </button>
      <input
        ref={entrada}
        type="file"
        accept="application/json,.json"
        className={estilos.entrada}
        onChange={elegirArchivo}
        aria-label="Archivo del expediente"
      />
      {error && (
        <span role="alert" className={estilos.error}>
          {error}
        </span>
      )}
    </section>
  );
}

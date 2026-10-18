import { etiquetaCuatrimestre } from '../../domain/cursada.js';
import { escalaLetra } from '../../domain/escala.js';
import { estadoDeCursada } from '../../domain/pensum.js';
import estilos from './TarjetaMateria.module.css';

/** Letra de una nota, o null si la nota guardada no es válida (por ejemplo, de un archivo importado). */
function letraDeNota(nota) {
  try {
    return escalaLetra(nota).letra;
  } catch {
    return null;
  }
}

/**
 * Tarjeta de una materia del pensum: código, créditos, estado, nombre,
 * prerrequisitos y, si ya se cursó, su nota y su cuatrimestre. Al pulsarla
 * se abre el panel para marcarla.
 * @param {{ materia: object, cursada: object | null, indice: Map<string, object>, onAbrir: (materia: object) => void }} props
 */
export function TarjetaMateria({ materia, cursada, indice, onAbrir }) {
  const estado = estadoDeCursada(cursada);
  const tieneNota = cursada?.notaFinal != null;
  const letra = tieneNota ? letraDeNota(cursada.notaFinal) : null;
  const cuando = etiquetaCuatrimestre(cursada?.cuatrimestreCursado);

  return (
    <article className={estilos.tarjeta} data-estado={estado.tipo}>
      <div className={estilos.fila}>
        <span className={estilos.codigo}>{materia.codigo}</span>
        <span className={estilos.insignia}>{materia.creditos} cr.</span>
        <span className={estilos.estado}>{estado.etiqueta}</span>
      </div>

      <h3 className={estilos.nombre}>
        <button type="button" className={estilos.accion} onClick={() => onAbrir(materia)}>
          {materia.nombre}
        </button>
      </h3>

      {materia.prerrequisitos.length > 0 && (
        <p className={estilos.prerrequisitos}>
          <span className={estilos.etiquetaPrereq}>Requiere</span>
          {materia.prerrequisitos.map((codigo) => (
            <span key={codigo} className={estilos.prereq} title={indice.get(codigo)?.nombre}>
              {codigo}
            </span>
          ))}
        </p>
      )}

      {(tieneNota || cuando) && (
        <p className={estilos.nota}>
          {tieneNota && `Nota: ${cursada.notaFinal}${letra ? ` · ${letra}` : ''}`}
          {tieneNota && cuando && ' · '}
          {cuando}
        </p>
      )}
    </article>
  );
}

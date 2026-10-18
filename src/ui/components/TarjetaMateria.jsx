import { estadoDeCursada } from '../../domain/pensum.js';
import estilos from './TarjetaMateria.module.css';

/**
 * Tarjeta de una materia del pensum: código, créditos, estado, nombre y
 * prerrequisitos.
 * @param {{ materia: object, cursada: object | null, indice: Map<string, object> }} props
 */
export function TarjetaMateria({ materia, cursada, indice }) {
  const estado = estadoDeCursada(cursada);

  return (
    <article className={estilos.tarjeta} data-estado={estado.tipo}>
      <div className={estilos.fila}>
        <span className={estilos.codigo}>{materia.codigo}</span>
        <span className={estilos.insignia}>{materia.creditos} cr.</span>
        <span className={estilos.estado}>{estado.etiqueta}</span>
      </div>

      <h3 className={estilos.nombre}>{materia.nombre}</h3>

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

      {cursada?.notaFinal != null && <p className={estilos.nota}>Nota: {cursada.notaFinal}</p>}
    </article>
  );
}

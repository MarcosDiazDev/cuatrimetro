import { TarjetaMateria } from './TarjetaMateria.jsx';
import estilos from './Cuatrimestre.module.css';

/**
 * Columna de un cuatrimestre: su cabecera con el total de créditos y la lista
 * de materias.
 * @param {{ numero: number, creditos: number, materias: object[], indice: Map<string, object>, cursadasPorCodigo: Map<string, object>, onAbrirMateria: (materia: object) => void }} props
 */
export function Cuatrimestre({
  numero,
  creditos,
  materias,
  indice,
  cursadasPorCodigo,
  onAbrirMateria,
}) {
  return (
    <section className={estilos.columna} aria-label={`Cuatrimestre ${numero}`}>
      <header className={estilos.cabecera}>
        <h2 className={estilos.titulo}>Cuatrimestre {numero}</h2>
        <span className={estilos.creditos}>{creditos} cr.</span>
      </header>
      <ul className={estilos.lista}>
        {materias.map((materia) => (
          <li key={materia.codigo}>
            <TarjetaMateria
              materia={materia}
              cursada={cursadasPorCodigo.get(materia.codigo) ?? null}
              indice={indice}
              onAbrir={onAbrirMateria}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

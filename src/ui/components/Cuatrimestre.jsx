import { TarjetaMateria } from './TarjetaMateria.jsx';
import estilos from './Cuatrimestre.module.css';

/**
 * Panel del cuatrimestre activo: muestra su número, créditos y las materias.
 * @param {{ numero: number, creditos: number, materias: object[], indice: Map<string, object>, cursadasPorCodigo: Map<string, object>, umbrales: object, onAbrirMateria: (materia: object) => void }} props
 */
export function Cuatrimestre({
  numero,
  creditos,
  materias,
  indice,
  cursadasPorCodigo,
  umbrales,
  onAbrirMateria,
}) {
  return (
    <section className={estilos.panel} aria-label={`Cuatrimestre ${numero}`}>
      <header className={estilos.cabecera}>
        <h2 className={estilos.titulo}>Cuatrimestre {numero}</h2>
        <span className={estilos.creditos}>
          {creditos} créditos · {materias.length} materias
        </span>
      </header>
      <ul className={estilos.grid}>
        {materias.map((materia) => (
          <li key={materia.codigo}>
            <TarjetaMateria
              materia={materia}
              cursada={cursadasPorCodigo.get(materia.codigo) ?? null}
              indice={indice}
              umbrales={umbrales}
              onAbrir={onAbrirMateria}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

import estilos from './Pagina.module.css';

/**
 * Armazón de una página con título, descripción y contenido.
 * @param {{
 *   titulo: string,
 *   descripcion?: string,
 *   acciones?: import('react').ReactNode,
 *   children: import('react').ReactNode,
 * }} props
 */
export function Pagina({ titulo, descripcion, acciones, children }) {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.cabecera}>
        <div className={estilos.interior}>
          <div>
            <h1 className={estilos.titulo}>{titulo}</h1>
            {descripcion && <p className={estilos.descripcion}>{descripcion}</p>}
          </div>
          {acciones && <div className={estilos.acciones}>{acciones}</div>}
        </div>
      </header>
      <main className={estilos.contenido}>{children}</main>
    </div>
  );
}

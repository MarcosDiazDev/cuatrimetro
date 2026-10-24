import { NAVEGACION } from '../router/rutas.js';
import { Enlace } from '../router/Enlace.jsx';
import estilos from './BarraNavegacion.module.css';

/**
 * Navegación principal: marca y enlaces. En escritorio va arriba; en móvil se
 * fija abajo, dentro del área segura del dispositivo.
 * @param {{ ruta: string }} props
 */
export function BarraNavegacion({ ruta }) {
  return (
    <nav className={estilos.barra} aria-label="Navegación principal">
      <div className={estilos.interior}>
        <Enlace href="/" className={estilos.marca} aria-label="Cuatrímetro, ir al pensum">
          <span className={estilos.punto} aria-hidden="true" />
          <span className={estilos.marcaTexto}>Cuatrímetro</span>
        </Enlace>
        <ul className={estilos.lista}>
          {NAVEGACION.map(({ ruta: destino, etiqueta }) => (
            <li key={destino}>
              <Enlace
                href={destino}
                className={estilos.enlace}
                aria-current={ruta === destino ? 'page' : undefined}
              >
                {etiqueta}
              </Enlace>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

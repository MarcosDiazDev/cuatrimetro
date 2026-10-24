import { Enlace } from '../router/Enlace.jsx';
import { Pagina } from '../components/Pagina.jsx';
import estilos from './NoEncontrada.module.css';

/** Pantalla para rutas que no existen. */
export function NoEncontrada() {
  return (
    <Pagina
      titulo="Página no encontrada"
      descripcion="La dirección que abriste no existe o cambió de lugar."
    >
      <p className={estilos.mensaje}>
        <Enlace href="/" className={estilos.enlace}>
          Volver al pensum
        </Enlace>
      </p>
    </Pagina>
  );
}

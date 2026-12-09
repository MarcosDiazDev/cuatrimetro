import { useExpediente } from '../../state/expedienteContext.js';
import { Enlace } from '../router/Enlace.jsx';
import { Pagina } from '../components/Pagina.jsx';
import { ResumenPromedios } from '../components/ResumenPromedios.jsx';
import { useResumenPromedios } from '../hooks/useResumenPromedios.js';
import estilos from './Promedios.module.css';

/** Página de promedios, notify, guardián de la beca y simulador. */
export function Promedios() {
  const { datos } = useExpediente();
  const resumen = useResumenPromedios();
  const { umbrales } = datos.configuracion;

  return (
    <Pagina
      titulo="Promedios y beca"
      descripcion="Tu promedio, el GPA, los notify y lo que necesitas para mantener la beca."
      acciones={
        <>
          <Enlace href="/historial" className={estilos.enlace}>
            Ver historial
          </Enlace>
          <Enlace href="/perfil" className={estilos.enlace}>
            Editar reglas
          </Enlace>
        </>
      }
    >
      <ResumenPromedios
        resumenPromedios={resumen}
        umbralGpaBeca={umbrales?.gpaBeca}
        umbralNotify={umbrales?.notify}
      />
    </Pagina>
  );
}

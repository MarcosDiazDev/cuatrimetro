import pensum from '../../data/pensum.json';
import { useExpediente } from '../../state/expedienteContext.js';
import { Pagina } from '../components/Pagina.jsx';
import { ResumenProyeccion } from '../components/ResumenProyeccion.jsx';

/** Página de proyección: ruta crítica, mapa, graduación y asistente. */
export function Proyeccion() {
  const { datos } = useExpediente();
  const { configuracion } = datos;

  return (
    <Pagina
      titulo="Proyección y selección"
      descripcion="Mira lo que viene, arma tu ruta y elige la siguiente matrícula con Plan A y Plan B."
    >
      <ResumenProyeccion
        cursadas={datos.materiasCursadas}
        materias={pensum.materias}
        horasPasantia={pensum.horasPasantia}
        horasPasantiaAcumuladas={configuracion.pasantiaHorasAcumuladas ?? 0}
      />
    </Pagina>
  );
}

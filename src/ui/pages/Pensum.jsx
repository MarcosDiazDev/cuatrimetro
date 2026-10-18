import pensum from '../../data/pensum.json';
import { indicePorCodigo, pensumPorCuatrimestre, resumenCreditos } from '../../domain/pensum.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { Cuatrimestre } from '../components/Cuatrimestre.jsx';
import { Encabezado } from '../components/Encabezado.jsx';
import estilos from './Pensum.module.css';

/** Pantalla principal: el pensum completo, cuatrimestre por cuatrimestre. */
export function Pensum() {
  const { datos } = useExpediente();
  const { materias, carrera } = pensum;

  const grupos = pensumPorCuatrimestre(materias);
  const indice = indicePorCodigo(materias);
  const cursadasPorCodigo = new Map(
    datos.materiasCursadas.map((materia) => [materia.codigo, materia]),
  );
  const resumen = resumenCreditos(datos.materiasCursadas, materias);

  return (
    <div className={estilos.pagina}>
      <Encabezado carrera={carrera} resumen={resumen} />
      <main className={estilos.tablero}>
        {grupos.map((grupo) => (
          <Cuatrimestre
            key={grupo.cuatrimestre}
            numero={grupo.cuatrimestre}
            creditos={grupo.creditos}
            materias={grupo.materias}
            indice={indice}
            cursadasPorCodigo={cursadasPorCodigo}
          />
        ))}
      </main>
    </div>
  );
}

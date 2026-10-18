import { useState } from 'react';
import pensum from '../../data/pensum.json';
import { indicePorCodigo, pensumPorCuatrimestre, resumenCreditos } from '../../domain/pensum.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { Cuatrimestre } from '../components/Cuatrimestre.jsx';
import { Encabezado } from '../components/Encabezado.jsx';
import { PanelMateria } from '../components/PanelMateria.jsx';
import estilos from './Pensum.module.css';

/** Pantalla principal: el pensum completo, cuatrimestre por cuatrimestre. */
export function Pensum() {
  const { datos, dispatch } = useExpediente();
  const [abierta, setAbierta] = useState(null);
  const { materias, carrera } = pensum;

  const grupos = pensumPorCuatrimestre(materias);
  const indice = indicePorCodigo(materias);
  const cursadasPorCodigo = new Map(
    datos.materiasCursadas.map((materia) => [materia.codigo, materia]),
  );
  const resumen = resumenCreditos(datos.materiasCursadas, materias);

  const guardar = (cursada) => {
    dispatch({ tipo: ACCIONES.MARCAR_MATERIA, materia: cursada });
    setAbierta(null);
  };

  const quitar = () => {
    dispatch({ tipo: ACCIONES.QUITAR_MATERIA, codigo: abierta.codigo });
    setAbierta(null);
  };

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
            onAbrirMateria={setAbierta}
          />
        ))}
      </main>
      {abierta && (
        <PanelMateria
          key={abierta.codigo}
          materia={abierta}
          cursada={cursadasPorCodigo.get(abierta.codigo) ?? null}
          umbralAprobar={datos.configuracion.umbrales.aprobar}
          onGuardar={guardar}
          onQuitar={quitar}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  );
}

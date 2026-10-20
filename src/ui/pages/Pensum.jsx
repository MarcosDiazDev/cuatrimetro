import { useState } from 'react';
import pensum from '../../data/pensum.json';
import {
  indicePorCodigo,
  pensumPorCuatrimestre,
  resumenCreditos,
  resumenCuatrimestre,
} from '../../domain/pensum.js';
import { descargar, importarExpediente, textoExportacion } from '../../storage/archivos.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { AccionesExpediente } from '../components/AccionesExpediente.jsx';
import { Cuatrimestre } from '../components/Cuatrimestre.jsx';
import { Encabezado } from '../components/Encabezado.jsx';
import { FranjaCuatrimestres } from '../components/FranjaCuatrimestres.jsx';
import { idPanelCuatrimestre, idPestana } from '../components/idsCuatrimestre.js';
import { PanelMateria } from '../components/PanelMateria.jsx';
import estilos from './Pensum.module.css';

/** Pantalla principal: el pensum completo, cuatrimestre por cuatrimestre. */
export function Pensum() {
  const { datos, dispatch } = useExpediente();
  const [abierta, setAbierta] = useState(null);
  const [errorImportacion, setErrorImportacion] = useState(null);
  const { materias, carrera } = pensum;

  const grupos = pensumPorCuatrimestre(materias);
  const indice = indicePorCodigo(materias);
  const cursadasPorCodigo = new Map(
    datos.materiasCursadas.map((materia) => [materia.codigo, materia]),
  );
  const resumen = resumenCreditos(datos.materiasCursadas, materias);
  const resumenes = grupos.map((grupo) =>
    resumenCuatrimestre(grupo.cuatrimestre, grupo.materias, datos.materiasCursadas),
  );

  // Al abrir: el cuatrimestre con materias en curso; si no, el primero que
  // todavía tenga pendientes; y si todo está aprobado, el primero.
  const [activo, setActivo] = useState(() => {
    const enCurso = resumenes.find((r) => r.enCurso > 0);
    if (enCurso) return enCurso.cuatrimestre;
    const pendiente = resumenes.find((r) => r.aprobados < r.total);
    return (pendiente ?? resumenes[0])?.cuatrimestre ?? null;
  });

  const guardar = (cursada) => {
    dispatch({ tipo: ACCIONES.MARCAR_MATERIA, materia: cursada });
    setAbierta(null);
  };

  const quitar = () => {
    dispatch({ tipo: ACCIONES.QUITAR_MATERIA, codigo: abierta.codigo });
    setAbierta(null);
  };

  const agregarEvaluacion = (evaluacion) => {
    dispatch({ tipo: ACCIONES.AGREGAR_EVALUACION, codigo: abierta.codigo, evaluacion });
  };

  const quitarEvaluacion = (evaluacionId) => {
    dispatch({ tipo: ACCIONES.QUITAR_EVALUACION, codigo: abierta.codigo, evaluacionId });
  };

  const cambiarPlantilla = (plantilla) => {
    dispatch({ tipo: ACCIONES.ACTUALIZAR_PLANTILLA, codigo: abierta.codigo, plantilla });
  };

  const exportar = () => {
    setErrorImportacion(null);
    descargar(textoExportacion(datos));
  };

  const importar = async (archivo) => {
    try {
      const importado = await importarExpediente(archivo);
      if (window.confirm('El archivo reemplazará tu expediente actual. ¿Continuar?')) {
        dispatch({ tipo: ACCIONES.REEMPLAZAR_EXPEDIENTE, expediente: importado });
        setErrorImportacion(null);
      }
    } catch (e) {
      setErrorImportacion(`No se pudo importar: ${e.message}`);
    }
  };

  return (
    <div className={estilos.pagina}>
      <Encabezado carrera={carrera} resumen={resumen} />
      <AccionesExpediente onExportar={exportar} onImportar={importar} error={errorImportacion} />
      <FranjaCuatrimestres
        cuatrimestres={grupos.map((grupo, i) => ({
          cuatrimestre: grupo.cuatrimestre,
          resumen: resumenes[i],
        }))}
        activo={activo}
        onElegir={setActivo}
      />
      <main
        className={estilos.contenido}
        id={idPanelCuatrimestre}
        role="tabpanel"
        aria-labelledby={activo === null ? undefined : idPestana(activo)}
      >
        {grupos
          .filter((grupo) => grupo.cuatrimestre === activo)
          .map((grupo) => (
            <Cuatrimestre
              key={grupo.cuatrimestre}
              numero={grupo.cuatrimestre}
              creditos={grupo.creditos}
              materias={grupo.materias}
              indice={indice}
              cursadasPorCodigo={cursadasPorCodigo}
              umbrales={datos.configuracion.umbrales}
              onAbrirMateria={setAbierta}
            />
          ))}
      </main>
      {abierta && (
        <PanelMateria
          key={abierta.codigo}
          materia={abierta}
          cursada={cursadasPorCodigo.get(abierta.codigo) ?? null}
          umbrales={datos.configuracion.umbrales}
          onGuardar={guardar}
          onQuitar={quitar}
          onAgregarEvaluacion={agregarEvaluacion}
          onQuitarEvaluacion={quitarEvaluacion}
          onCambiarPlantilla={cambiarPlantilla}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  );
}

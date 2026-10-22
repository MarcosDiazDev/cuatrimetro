import { useState } from 'react';
import pensum from '../../data/pensum.json';
import {
  indicePorCodigo,
  pensumPorCuatrimestre,
  resumenCreditos,
  resumenCuatrimestre,
} from '../../domain/pensum.js';
import { resumenPromedios } from '../../domain/promedios.js';
import { descargar, importarExpediente, textoExportacion } from '../../storage/archivos.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { AccionesExpediente } from '../components/AccionesExpediente.jsx';
import { Cuatrimestre } from '../components/Cuatrimestre.jsx';
import { Encabezado } from '../components/Encabezado.jsx';
import { FranjaCuatrimestres } from '../components/FranjaCuatrimestres.jsx';
import { idPanelCuatrimestre, idPestana } from '../components/idsCuatrimestre.js';
import { PanelMateria } from '../components/PanelMateria.jsx';
import { PanelPromedios } from '../components/PanelPromedios.jsx';
import { PanelProyeccion } from '../components/PanelProyeccion.jsx';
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

  // Promedios de la Fase 4: acumulado, por cuatrimestre cursado y notify
  const { configuracion } = datos;
  const promediosTotales = resumenPromedios(datos.materiasCursadas, materias, {
    umbralNotify: configuracion.umbrales?.notify,
    maximo: 3,
  });

  // Índice de promedios por cuatrimestre cursado (ej. "2026-1") para enriquecer la franja
  const promediosPorCuatCursado = new Map(
    promediosTotales.porCuatrimestre.map((r) => [r.cuatrimestre, r]),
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

  // Para la franja: busca el cuatrimestre cursado más reciente de las materias
  // del cuatrimestre del pensum (número), para enricher la chip con promedios.
  // Como un cuatrimestre del pensum puede tener materias cursadas en distintos
  // periodos, se elige el último periodo cursado de ese cuatrimestre.
  const promedioInfoPorNumero = (numeroCuatrimestre) => {
    // Materias del pensum en ese cuatrimestre
    const grupo = grupos.find((g) => g.cuatrimestre === numeroCuatrimestre);
    if (!grupo) return null;
    const codigos = new Set(grupo.materias.map((m) => m.codigo));

    // Cuatrimestres cursados que tienen al menos una materia de ese cuatrimestre del pensum
    const cuatrimestresCursados = new Set();
    for (const cursada of datos.materiasCursadas) {
      if (codigos.has(cursada.codigo) && cursada.cuatrimestreCursado) {
        cuatrimestresCursados.add(cursada.cuatrimestreCursado);
      }
    }
    if (cuatrimestresCursados.size === 0) return null;

    // Toma el más reciente (orden lexicográfico funciona con formato AAAA-N)
    const ultimo = [...cuatrimestresCursados].sort().at(-1);
    return promediosPorCuatCursado.get(ultimo) ?? null;
  };

  return (
    <div className={estilos.pagina}>
      <Encabezado
        carrera={carrera}
        resumen={resumen}
        gpa={promediosTotales.acumulado.gpa}
        promedio={promediosTotales.acumulado.promedio}
      />
      <AccionesExpediente onExportar={exportar} onImportar={importar} error={errorImportacion} />
      <PanelPromedios
        resumenPromedios={promediosTotales}
        umbralGpaBeca={configuracion.umbrales?.gpaBeca}
        umbralNotify={configuracion.umbrales?.notify}
      />
      <PanelProyeccion
        cursadas={datos.materiasCursadas}
        materias={materias}
        horasPasantia={pensum.horasPasantia}
        horasPasantiaAcumuladas={configuracion.pasantiaHorasAcumuladas ?? 0}
        onCambiarPasantia={(horas) => dispatch({ tipo: ACCIONES.ACTUALIZAR_PASANTIA, horas })}
      />
      <FranjaCuatrimestres
        cuatrimestres={grupos.map((grupo, i) => ({
          cuatrimestre: grupo.cuatrimestre,
          resumen: resumenes[i],
          promedioInfo: promedioInfoPorNumero(grupo.cuatrimestre),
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

import { useState } from 'react';
import pensum from '../../data/pensum.json';
import {
  indicePorCodigo,
  pensumPorCuatrimestre,
  resumenCreditos,
  resumenCuatrimestre,
} from '../../domain/pensum.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { Cuatrimestre } from '../components/Cuatrimestre.jsx';
import { Encabezado } from '../components/Encabezado.jsx';
import { FranjaCuatrimestres } from '../components/FranjaCuatrimestres.jsx';
import { idPanelCuatrimestre, idPestana } from '../components/idsCuatrimestre.js';
import { PanelMateria } from '../components/PanelMateria.jsx';
import { useResumenPromedios } from '../hooks/useResumenPromedios.js';
import estilos from './Pensum.module.css';

const CLAVE_ACTIVO = 'cuatrimetro:cuatrimestre-activo';

/** Cuatrimestre que se abre: el guardado, el que tiene materias en curso o el primero pendiente. */
function cuatrimestreInicial(resumenes) {
  if (typeof window !== 'undefined') {
    try {
      const guardado = window.sessionStorage.getItem(CLAVE_ACTIVO);
      if (guardado !== null) {
        const numero = Number(guardado);
        if (resumenes.some((resumen) => resumen.cuatrimestre === numero)) return numero;
      }
    } catch {
      // Sin sessionStorage se usa la selección automática.
    }
  }
  const enCurso = resumenes.find((r) => r.enCurso > 0);
  if (enCurso) return enCurso.cuatrimestre;
  const pendiente = resumenes.find((r) => r.aprobados < r.total);
  return (pendiente ?? resumenes[0])?.cuatrimestre ?? null;
}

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
  const resumenes = grupos.map((grupo) =>
    resumenCuatrimestre(grupo.cuatrimestre, grupo.materias, datos.materiasCursadas),
  );

  // Promedios compartidos con la página /promedios
  const promediosTotales = useResumenPromedios();

  // Índice de promedios por cuatrimestre cursado (ej. "2026-1") para enriquecer la franja
  const promediosPorCuatCursado = new Map(
    promediosTotales.porCuatrimestre.map((r) => [r.cuatrimestre, r]),
  );

  const [activo, setActivo] = useState(() => cuatrimestreInicial(resumenes));

  const elegirCuatrimestre = (numero) => {
    setActivo(numero);
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(CLAVE_ACTIVO, String(numero));
    } catch {
      // Sin sessionStorage se mantiene la selección en memoria.
    }
  };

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

  const registrarEvaluacion = (evaluacionId, obtenidos) => {
    dispatch({
      tipo: ACCIONES.REGISTRAR_EVALUACION,
      codigo: abierta.codigo,
      evaluacionId,
      obtenidos,
    });
  };

  const quitarEvaluacion = (evaluacionId) => {
    dispatch({ tipo: ACCIONES.QUITAR_EVALUACION, codigo: abierta.codigo, evaluacionId });
  };

  const cambiarPlantilla = (plantilla) => {
    dispatch({ tipo: ACCIONES.ACTUALIZAR_PLANTILLA, codigo: abierta.codigo, plantilla });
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
        notify={promediosTotales.notificaciones}
      />
      <FranjaCuatrimestres
        cuatrimestres={grupos.map((grupo, i) => ({
          cuatrimestre: grupo.cuatrimestre,
          resumen: resumenes[i],
          promedioInfo: promedioInfoPorNumero(grupo.cuatrimestre),
        }))}
        activo={activo}
        onElegir={elegirCuatrimestre}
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
          onRegistrarEvaluacion={registrarEvaluacion}
          onQuitarEvaluacion={quitarEvaluacion}
          onCambiarPlantilla={cambiarPlantilla}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  );
}

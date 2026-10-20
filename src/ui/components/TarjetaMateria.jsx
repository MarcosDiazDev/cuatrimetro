import { etiquetaCuatrimestre } from '../../domain/cursada.js';
import { escalaLetra } from '../../domain/escala.js';
import { ETIQUETAS_SEMAFORO, notaDeMateria, resumenMateria, semáforo } from '../../domain/notas.js';
import { estadoDeCursada } from '../../domain/pensum.js';
import estilos from './TarjetaMateria.module.css';

/** Letra de una nota, o null si la nota guardada no es válida (por ejemplo, de un archivo importado). */
function letraDeNota(nota) {
  try {
    return escalaLetra(nota).letra;
  } catch {
    return null;
  }
}

/** Puntos que faltan para un objetivo; «—» cuando ya no se alcanza. */
function textoNecesario(objetivo) {
  return objetivo.necesario === null ? '—' : objetivo.necesario;
}

/**
 * Tarjeta de una materia del pensum: código, créditos, estado, nombre,
 * prerrequisitos y, si ya se cursó, su nota y su cuatrimestre. Si tiene notas
 * por periodo, muestra el techo y lo que necesita para cada objetivo. Al
 * pulsarla se abre el panel para marcarla.
 * @param {{ materia: object, cursada: object | null, indice: Map<string, object>, umbrales: object, onAbrir: (materia: object) => void }} props
 */
export function TarjetaMateria({ materia, cursada, indice, umbrales, onAbrir }) {
  const estado = estadoDeCursada(cursada);
  const tieneNota = cursada?.notaFinal != null;
  const letra = tieneNota ? letraDeNota(cursada.notaFinal) : null;
  const cuando = etiquetaCuatrimestre(cursada?.cuatrimestreCursado);

  const evaluaciones = cursada?.evaluaciones ?? [];
  const tieneEvaluaciones = evaluaciones.length > 0;
  const resumen = cursada
    ? resumenMateria(cursada.plantilla ?? null, evaluaciones, umbrales.objetivos)
    : null;
  const nota = notaDeMateria(cursada);
  const nivel = semáforo(nota, { piso: umbrales.pisoMateria, aprobar: umbrales.aprobar });
  const avisarPiso = umbrales.avisarPiso && nota !== null && nota < umbrales.pisoMateria;

  return (
    <article className={estilos.tarjeta} data-estado={estado.tipo}>
      <div className={estilos.fila}>
        <span className={estilos.codigo}>{materia.codigo}</span>
        <span className={estilos.insignia}>{materia.creditos} cr.</span>
        <span className={estilos.estado}>{estado.etiqueta}</span>
      </div>

      <h3 className={estilos.nombre}>
        <button type="button" className={estilos.accion} onClick={() => onAbrir(materia)}>
          {materia.nombre}
        </button>
      </h3>

      {materia.prerrequisitos.length > 0 && (
        <p className={estilos.prerrequisitos}>
          <span className={estilos.etiquetaPrereq}>Requiere</span>
          {materia.prerrequisitos.map((codigo) => (
            <span key={codigo} className={estilos.prereq} title={indice.get(codigo)?.nombre}>
              {codigo}
            </span>
          ))}
        </p>
      )}

      {(tieneNota || cuando) && (
        <p className={estilos.nota}>
          {tieneNota && `Nota: ${cursada.notaFinal}${letra ? ` · ${letra}` : ''}`}
          {tieneNota && cuando && ' · '}
          {cuando}
        </p>
      )}

      {nota !== null && (
        <div className={estilos.semaforoFila}>
          <span className={estilos.semaforo} data-nivel={nivel}>
            {ETIQUETAS_SEMAFORO[nivel]}
          </span>
          {tieneEvaluaciones && <span className={estilos.techo}>Techo {resumen.techo}</span>}
        </div>
      )}

      {tieneEvaluaciones && (
        <p className={estilos.trabajas}>
          <span className={estilos.etiquetaPrereq}>Trabajas por</span>
          <span className={estilos.objetivo}>A {textoNecesario(resumen.objetivos.a)}</span>
          <span className={estilos.objetivo}>B {textoNecesario(resumen.objetivos.b)}</span>
          <span className={estilos.objetivo}>C {textoNecesario(resumen.objetivos.c)}</span>
        </p>
      )}

      {avisarPiso && (
        <p className={estilos.avisoPiso} role="status">
          Bajo tu piso de {umbrales.pisoMateria}
        </p>
      )}
    </article>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import {
  ESTADOS_ELEGIBLES,
  ETIQUETAS_ESTADO,
  construirCursada,
  estadoLlevaNota,
  formularioInicial,
  listarCuatrimestres,
  validarCursada,
} from '../../domain/cursada.js';
import { escalaLetra } from '../../domain/escala.js';
import { eventosEvaluaciones, proximoEventoPendiente } from '../../domain/horario.js';
import { sugerirNombre } from '../../domain/nombresEvaluacion.js';
import {
  ETIQUETAS_SEMAFORO,
  PERIODOS,
  TIPOS_EVALUACION,
  construirEvaluacion,
  construirPlantilla,
  evaluacionesPorPeriodo,
  formularioEvaluacionInicial,
  notaDeMateria,
  plantillaCompleta,
  resumenMateria,
  semáforo,
  validarEvaluacion,
  validarPlantilla,
} from '../../domain/notas.js';
import { ModoExamen } from './ModoExamen.jsx';
import estilos from './PanelMateria.module.css';

/** Cuatrimestres que se pueden elegir al marcar una materia. */
const CUATRIMESTRES = listarCuatrimestres(2026, 2029);

const DIFICULTADES = [
  { valor: 1, etiqueta: '1 · Muy fácil' },
  { valor: 2, etiqueta: '2 · Fácil' },
  { valor: 3, etiqueta: '3 · Normal' },
  { valor: 4, etiqueta: '4 · Difícil' },
  { valor: 5, etiqueta: '5 · Muy difícil' },
];

const CAMPOS_PLANTILLA = [
  { campo: 'parciales', etiqueta: 'Parciales' },
  { campo: 'final', etiqueta: 'Final o proyecto' },
  { campo: 'otros', etiqueta: 'Asignaciones y prácticas' },
];

const VISTAS = [
  {
    id: 'estado',
    etiqueta: 'Estado',
    ayuda: 'Elige el estado y pulsa Guardar para aplicar los cambios.',
  },
  {
    id: 'notas',
    etiqueta: 'Notas',
    ayuda: 'Las evaluaciones se guardan al instante.',
  },
  {
    id: 'puntuacion',
    etiqueta: 'Puntuación',
    ayuda: 'Ajusta la plantilla y pulsa Guardar puntuación.',
  },
];

/** Identificador único para una evaluación nueva. */
function nuevoId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
}

/** Letra y puntos de una nota escrita en el formulario, o null si todavía no vale. */
function vistaPreviaDeNota(texto) {
  if (texto === '' || texto === null) return null;
  const nota = Number(texto);
  return nota >= 0 && nota <= 100 ? escalaLetra(nota) : null;
}

/** Un campo del formulario: su etiqueta, el control, una ayuda y, si falla, el error. */
function Campo({ id, etiqueta, ayuda, error, children }) {
  return (
    <div className={estilos.campo}>
      <label htmlFor={id} className={estilos.etiqueta}>
        {etiqueta}
      </label>
      {children}
      {ayuda && <span className={estilos.vista}>{ayuda}</span>}
      {error && (
        <span id={`${id}-error`} className={estilos.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/**
 * Ventana para marcar una materia del pensum como aprobada, en curso,
 * reprobada o retirada, con su nota, su cuatrimestre y su dificultad. Si la
 * materia ya está registrada, aquí mismo se apuntan sus evaluaciones por
 * periodo y se edita su plantilla de puntuación. Se organiza en tres vistas:
 * Estado, Notas y Puntuación.
 * @param {{
 *   materia: object,
 *   cursada: object | null,
 *   umbrales: object,
 *   onGuardar: (cursada: object) => void,
 *   onQuitar: () => void,
 *   onAgregarEvaluacion: (evaluacion: object) => void,
 *   onRegistrarEvaluacion: (evaluacionId: string, obtenidos: number) => void,
 *   onQuitarEvaluacion: (evaluacionId: string) => void,
 *   onCambiarPlantilla: (plantilla: object) => void,
 *   onCerrar: () => void,
 * }} props
 */
export function PanelMateria({
  materia,
  cursada,
  umbrales,
  onGuardar,
  onQuitar,
  onAgregarEvaluacion,
  onRegistrarEvaluacion,
  onQuitarEvaluacion,
  onCambiarPlantilla,
  onCerrar,
}) {
  const dialogo = useRef(null);
  const base = useId();
  const [vista, setVista] = useState('estado');
  const [formulario, setFormulario] = useState(() => formularioInicial(cursada));
  const [intentado, setIntentado] = useState(false);

  const [periodo, setPeriodo] = useState(1);
  const [mostrarEvaluacion, setMostrarEvaluacion] = useState(false);
  const [formEvaluacion, setFormEvaluacion] = useState(formularioEvaluacionInicial);
  const [intentadoEvaluacion, setIntentadoEvaluacion] = useState(false);
  const [resultadoId, setResultadoId] = useState(null);
  const [textoResultado, setTextoResultado] = useState('');
  const [errorResultado, setErrorResultado] = useState('');
  const [formPlantilla, setFormPlantilla] = useState(() => plantillaCompleta(cursada?.plantilla));
  const [intentadoPlantilla, setIntentadoPlantilla] = useState(false);

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento && !elemento.open) elemento.showModal();
  }, []);

  const { valida, errores } = validarCursada(formulario, { umbralAprobar: umbrales.aprobar });
  const llevaNota = estadoLlevaNota(formulario.estado);
  const vistaPrevia = llevaNota ? vistaPreviaDeNota(formulario.notaFinal) : null;
  const mostrarError = (campo) => (intentado ? errores[campo] : undefined);

  const evaluaciones = cursada?.evaluaciones ?? [];
  const resumen = resumenMateria(cursada?.plantilla ?? null, evaluaciones, umbrales.objetivos);
  const delPeriodo = evaluacionesPorPeriodo(evaluaciones, periodo);
  const nota = notaDeMateria(cursada);
  const nivel = semáforo(nota, { piso: umbrales.pisoMateria, aprobar: umbrales.aprobar });
  const avisarPiso = umbrales.avisarPiso && nota !== null && nota < umbrales.pisoMateria;
  const eventosMateria = eventosEvaluaciones(cursada ? [cursada] : [], [materia]);
  const proximoEvento = proximoEventoPendiente(eventosMateria);

  const validacionEvaluacion = validarEvaluacion(formEvaluacion);
  const validacionPlantilla = validarPlantilla(formPlantilla);
  const mostrarErrorEvaluacion = (campo) =>
    intentadoEvaluacion ? validacionEvaluacion.errores[campo] : undefined;
  const mostrarErrorPlantilla = (campo) =>
    intentadoPlantilla ? validacionPlantilla.errores[campo] : undefined;

  const sumaPlantilla = CAMPOS_PLANTILLA.reduce(
    (total, { campo }) => total + (Number(formPlantilla[campo]) || 0),
    0,
  );

  const cambiar = (campo) => (evento) => {
    const { value } = evento.target;
    setFormulario((actual) => ({ ...actual, [campo]: value }));
  };

  const cambiarEvaluacion = (campo) => (evento) => {
    const { value } = evento.target;
    setFormEvaluacion((actual) => ({ ...actual, [campo]: value }));
  };

  // Al elegir el tipo se sugiere el nombre («Parcial 1», «Parcial 2»...), salvo que ya lo hayas escrito.
  const cambiarTipoEvaluacion = (evento) => {
    const { value } = evento.target;
    setFormEvaluacion((actual) => {
      const sugeridoAntes = sugerirNombre(actual.tipo, evaluaciones);
      const sinEscribir = actual.nombre === '' || actual.nombre === sugeridoAntes;
      return {
        ...actual,
        tipo: value,
        nombre: sinEscribir ? sugerirNombre(value, evaluaciones) : actual.nombre,
      };
    });
  };

  const cambiarPlantilla = (campo) => (evento) => {
    const { value } = evento.target;
    setFormPlantilla((actual) => ({ ...actual, [campo]: value }));
  };

  const enviar = (evento) => {
    evento.preventDefault();
    if (vista !== 'estado') return;
    setIntentado(true);
    if (valida) onGuardar(construirCursada(materia.codigo, formulario));
  };

  const abrirEvaluacion = () => {
    setMostrarEvaluacion(true);
    setIntentadoEvaluacion(false);
  };

  const cerrarEvaluacion = () => {
    setMostrarEvaluacion(false);
    setFormEvaluacion(formularioEvaluacionInicial());
    setIntentadoEvaluacion(false);
  };

  const agregarEvaluacion = () => {
    setIntentadoEvaluacion(true);
    if (!validacionEvaluacion.valida) return;
    onAgregarEvaluacion(construirEvaluacion(periodo, formEvaluacion, nuevoId()));
    cerrarEvaluacion();
  };

  const abrirResultado = (evaluacion) => {
    setResultadoId(evaluacion.id);
    setTextoResultado('');
    setErrorResultado('');
  };

  const cerrarResultado = () => {
    setResultadoId(null);
    setTextoResultado('');
    setErrorResultado('');
  };

  const guardarResultado = (evaluacion) => {
    const valor = textoResultado.trim() === '' ? Number.NaN : Number(textoResultado);
    if (Number.isNaN(valor) || valor < 0 || valor > evaluacion.posibles) {
      setErrorResultado(`Escribe un resultado entre 0 y ${evaluacion.posibles}`);
      return;
    }
    onRegistrarEvaluacion(evaluacion.id, valor);
    cerrarResultado();
  };

  const guardarPlantilla = () => {
    setIntentadoPlantilla(true);
    if (validacionPlantilla.valida) onCambiarPlantilla(construirPlantilla(formPlantilla));
  };

  const quitar = () => {
    if (window.confirm('¿Quitar esta materia del expediente?')) onQuitar();
  };

  const vistaActual = VISTAS.find((opcion) => opcion.id === vista) ?? VISTAS[0];
  const etiquetaEstado = formulario.estado ? ETIQUETAS_ESTADO[formulario.estado] : 'Sin marcar';

  return (
    <dialog
      ref={dialogo}
      className={estilos.dialogo}
      aria-labelledby="panel-materia-titulo"
      onCancel={(evento) => {
        evento.preventDefault();
        onCerrar();
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <form className={estilos.panel} onSubmit={enviar} noValidate>
        <header className={estilos.cabecera}>
          <p className={estilos.codigo}>
            {materia.codigo} · {materia.creditos} cr. · Cuatrimestre {materia.cuatrimestre}
          </p>
          <h2 id="panel-materia-titulo" className={estilos.titulo}>
            {materia.nombre}
          </h2>
          <div className={estilos.resumenCabecera}>
            <span className={estilos.estadoCabecera}>{etiquetaEstado}</span>
            <span className={estilos.notaCabecera}>
              Nota: {nota === null ? '—' : nota.toFixed(1)}
            </span>
          </div>
        </header>

        <div role="group" aria-label="Vistas de la materia" className={estilos.pestanas}>
          {VISTAS.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              className={estilos.pestana}
              aria-pressed={vista === opcion.id}
              disabled={opcion.id !== 'estado' && !cursada}
              onClick={() => setVista(opcion.id)}
            >
              {opcion.etiqueta}
            </button>
          ))}
        </div>
        <p className={estilos.ayudaVista}>{vistaActual.ayuda}</p>

        <div className={estilos.cuerpoPanel}>
          {vista === 'estado' && (
            <div className={estilos.contenidoVista}>
              <Campo id={`${base}-estado`} etiqueta="Estado" error={mostrarError('estado')}>
                <select
                  id={`${base}-estado`}
                  value={formulario.estado}
                  onChange={cambiar('estado')}
                  aria-invalid={Boolean(mostrarError('estado'))}
                  aria-describedby={mostrarError('estado') ? `${base}-estado-error` : undefined}
                >
                  <option value="">Elige…</option>
                  {ESTADOS_ELEGIBLES.map((estado) => (
                    <option key={estado} value={estado}>
                      {ETIQUETAS_ESTADO[estado]}
                    </option>
                  ))}
                </select>
              </Campo>

              {llevaNota && (
                <Campo
                  id={`${base}-nota`}
                  etiqueta="Nota final (0 a 100)"
                  ayuda={
                    vistaPrevia &&
                    `Letra ${vistaPrevia.letra} · ${vistaPrevia.puntos.toFixed(1)} puntos`
                  }
                  error={mostrarError('notaFinal')}
                >
                  <input
                    id={`${base}-nota`}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="any"
                    value={formulario.notaFinal}
                    onChange={cambiar('notaFinal')}
                    aria-invalid={Boolean(mostrarError('notaFinal'))}
                    aria-describedby={mostrarError('notaFinal') ? `${base}-nota-error` : undefined}
                  />
                </Campo>
              )}

              <Campo
                id={`${base}-cuatrimestre`}
                etiqueta="Cuatrimestre en que la cursaste"
                error={mostrarError('cuatrimestreCursado')}
              >
                <select
                  id={`${base}-cuatrimestre`}
                  value={formulario.cuatrimestreCursado}
                  onChange={cambiar('cuatrimestreCursado')}
                  aria-invalid={Boolean(mostrarError('cuatrimestreCursado'))}
                  aria-describedby={
                    mostrarError('cuatrimestreCursado') ? `${base}-cuatrimestre-error` : undefined
                  }
                >
                  <option value="">Elige…</option>
                  {CUATRIMESTRES.map(({ valor, etiqueta }) => (
                    <option key={valor} value={valor}>
                      {etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo id={`${base}-dificultad`} etiqueta="Dificultad (opcional)">
                <select
                  id={`${base}-dificultad`}
                  value={formulario.dificultad}
                  onChange={cambiar('dificultad')}
                >
                  <option value="">Sin indicar</option>
                  {DIFICULTADES.map(({ valor, etiqueta }) => (
                    <option key={valor} value={valor}>
                      {etiqueta}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>
          )}

          {vista === 'notas' && cursada && (
            <section className={estilos.notas} aria-labelledby={`${base}-notas-titulo`}>
              <h3 id={`${base}-notas-titulo`} className={estilos.tituloNotas}>
                Notas por periodo
              </h3>
              <p className={estilos.resumenNotas}>
                Asegurados {resumen.asegurados} de 100 · quedan {resumen.restantes} · techo{' '}
                {resumen.techo}
                {resumen.pendientes > 0 &&
                  ` · ${resumen.pendientes} pendiente${resumen.pendientes === 1 ? '' : 's'} ` +
                    `(${resumen.puntosPendientes} pts)`}
              </p>

              {nota !== null && (
                <div className={estilos.semaforoFila}>
                  <span className={estilos.semaforo} data-nivel={nivel}>
                    {ETIQUETAS_SEMAFORO[nivel]}
                  </span>
                  <span className={estilos.notaActual}>Nota actual: {nota.toFixed(1)}</span>
                </div>
              )}

              {avisarPiso && (
                <p className={estilos.avisoPiso} role="status">
                  Estás bajo tu piso personal de {umbrales.pisoMateria}
                </p>
              )}

              <ul className={estilos.objetivos} aria-label="Lo que necesitas para cada objetivo">
                {Object.entries(resumen.objetivos).map(([clave, objetivo]) => (
                  <li key={clave} className={estilos.objetivo}>
                    <span className={estilos.objetivoLetra}>{clave.toUpperCase()}</span>
                    <span className={estilos.objetivoMeta}>{objetivo.objetivo}</span>
                    <span className={estilos.objetivoTexto}>
                      {objetivo.necesario === null
                        ? 'no alcanza'
                        : `necesitas ${objetivo.necesario}`}
                    </span>
                  </li>
                ))}
              </ul>

              <ModoExamen resumen={resumen} proximoEvento={proximoEvento} />

              <div role="group" aria-label="Periodo" className={estilos.periodos}>
                {PERIODOS.map((numero) => (
                  <button
                    key={numero}
                    type="button"
                    className={estilos.periodo}
                    aria-pressed={numero === periodo}
                    onClick={() => setPeriodo(numero)}
                  >
                    Periodo {numero}
                  </button>
                ))}
              </div>

              {delPeriodo.length === 0 ? (
                <p className={estilos.vacio}>Sin evaluaciones en este periodo.</p>
              ) : (
                <ul className={estilos.lista}>
                  {delPeriodo.map((evaluacion) => {
                    const pendiente = evaluacion.obtenidos === null;
                    return (
                      <li key={evaluacion.id} className={estilos.evaluacion}>
                        <div className={estilos.evaluacionDatos}>
                          <span className={estilos.nombreEvaluacion}>{evaluacion.nombre}</span>
                          {evaluacion.fecha && (
                            <span className={estilos.fechaEvaluacion}>{evaluacion.fecha}</span>
                          )}
                        </div>
                        {pendiente ? (
                          resultadoId === evaluacion.id ? (
                            <div className={estilos.resultadoForm}>
                              <input
                                type="number"
                                inputMode="decimal"
                                min="0"
                                max={evaluacion.posibles}
                                step="any"
                                aria-label={`Resultado de ${evaluacion.nombre}`}
                                placeholder={`0 a ${evaluacion.posibles}`}
                                value={textoResultado}
                                onChange={(evento) => setTextoResultado(evento.target.value)}
                                aria-invalid={Boolean(errorResultado)}
                              />
                              <button
                                type="button"
                                className={estilos.secundario}
                                onClick={() => guardarResultado(evaluacion)}
                              >
                                Guardar resultado
                              </button>
                              <button
                                type="button"
                                className={estilos.quitarEvaluacion}
                                onClick={cerrarResultado}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <div className={estilos.accionesResultado}>
                              <span className={estilos.pendiente}>
                                Pendiente · {evaluacion.posibles} pts
                              </span>
                              <button
                                type="button"
                                className={estilos.secundario}
                                onClick={() => abrirResultado(evaluacion)}
                              >
                                Registrar resultado
                              </button>
                            </div>
                          )
                        ) : (
                          <span className={estilos.puntosEvaluacion}>
                            {evaluacion.obtenidos} / {evaluacion.posibles}
                          </span>
                        )}
                        {errorResultado && resultadoId === evaluacion.id && (
                          <span className={estilos.error} role="alert">
                            {errorResultado}
                          </span>
                        )}
                        <button
                          type="button"
                          className={estilos.quitarEvaluacion}
                          aria-label={`Quitar ${evaluacion.nombre}`}
                          onClick={() => onQuitarEvaluacion(evaluacion.id)}
                        >
                          Quitar
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {!mostrarEvaluacion ? (
                <button type="button" className={estilos.secundario} onClick={abrirEvaluacion}>
                  Agregar evaluación
                </button>
              ) : (
                <div className={estilos.formularioEvaluacion}>
                  <fieldset className={estilos.grupoEvaluacion}>
                    <legend className={estilos.leyendaGrupo}>¿Qué evaluación es?</legend>
                    <div className={estilos.camposEvaluacion}>
                      <Campo
                        id={`${base}-tipo`}
                        etiqueta="Tipo de evaluación"
                        error={mostrarErrorEvaluacion('tipo')}
                      >
                        <select
                          id={`${base}-tipo`}
                          value={formEvaluacion.tipo}
                          onChange={cambiarTipoEvaluacion}
                          aria-invalid={Boolean(mostrarErrorEvaluacion('tipo'))}
                        >
                          <option value="">Elige…</option>
                          {TIPOS_EVALUACION.map(({ valor, etiqueta }) => (
                            <option key={valor} value={valor}>
                              {etiqueta}
                            </option>
                          ))}
                        </select>
                      </Campo>
                      <Campo
                        id={`${base}-nombre-evaluacion`}
                        etiqueta="Nombre de la evaluación"
                        error={mostrarErrorEvaluacion('nombre')}
                      >
                        <input
                          id={`${base}-nombre-evaluacion`}
                          type="text"
                          placeholder="Ej.: Parcial 1, Práctica 3"
                          value={formEvaluacion.nombre}
                          onChange={cambiarEvaluacion('nombre')}
                          aria-invalid={Boolean(mostrarErrorEvaluacion('nombre'))}
                        />
                      </Campo>
                      <Campo
                        id={`${base}-fecha`}
                        etiqueta="Fecha (opcional)"
                        error={mostrarErrorEvaluacion('fecha')}
                      >
                        <input
                          id={`${base}-fecha`}
                          type="date"
                          value={formEvaluacion.fecha}
                          onChange={cambiarEvaluacion('fecha')}
                          aria-invalid={Boolean(mostrarErrorEvaluacion('fecha'))}
                        />
                      </Campo>
                    </div>
                  </fieldset>

                  <fieldset className={estilos.grupoEvaluacion}>
                    <legend className={estilos.leyendaGrupo}>Resultado</legend>
                    <div className={estilos.camposEvaluacion}>
                      <Campo
                        id={`${base}-posibles`}
                        etiqueta="Vale (puntos)"
                        error={mostrarErrorEvaluacion('posibles')}
                      >
                        <input
                          id={`${base}-posibles`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          value={formEvaluacion.posibles}
                          onChange={cambiarEvaluacion('posibles')}
                          aria-invalid={Boolean(mostrarErrorEvaluacion('posibles'))}
                        />
                      </Campo>
                      <Campo
                        id={`${base}-obtenidos`}
                        etiqueta="Sacaste (puntos, opcional)"
                        ayuda="Déjalo vacío si todavía no tienes la nota."
                        error={mostrarErrorEvaluacion('obtenidos')}
                      >
                        <input
                          id={`${base}-obtenidos`}
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          value={formEvaluacion.obtenidos}
                          onChange={cambiarEvaluacion('obtenidos')}
                          aria-invalid={Boolean(mostrarErrorEvaluacion('obtenidos'))}
                        />
                      </Campo>
                    </div>
                  </fieldset>

                  <div className={estilos.accionesEvaluacion}>
                    <button type="button" className={estilos.secundario} onClick={cerrarEvaluacion}>
                      Cancelar evaluación
                    </button>
                    <button type="button" className={estilos.primario} onClick={agregarEvaluacion}>
                      Guardar evaluación
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {vista === 'puntuacion' && cursada && (
            <section className={estilos.plantilla} aria-labelledby={`${base}-plantilla-titulo`}>
              <h3 id={`${base}-plantilla-titulo`} className={estilos.tituloNotas}>
                Plantilla de puntuación
              </h3>
              <div className={estilos.camposPlantilla}>
                {CAMPOS_PLANTILLA.map(({ campo, etiqueta }) => (
                  <label key={campo} className={estilos.campoPlantilla}>
                    <span className={estilos.subEtiqueta}>{etiqueta}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={formPlantilla[campo]}
                      onChange={cambiarPlantilla(campo)}
                      aria-label={etiqueta}
                      aria-invalid={Boolean(mostrarErrorPlantilla(campo))}
                    />
                  </label>
                ))}
              </div>
              <p
                className={`${estilos.sumaPlantilla} ${
                  sumaPlantilla === 100 ? estilos.sumaOk : estilos.sumaMal
                }`}
                aria-live="polite"
              >
                Suma: {sumaPlantilla} / 100
              </p>
              {mostrarErrorPlantilla('total') && (
                <span className={estilos.error} role="alert">
                  {mostrarErrorPlantilla('total')}
                </span>
              )}
              <button type="button" className={estilos.primario} onClick={guardarPlantilla}>
                Guardar puntuación
              </button>
            </section>
          )}
        </div>

        <footer className={estilos.acciones}>
          {vista === 'estado' ? (
            <>
              {cursada && (
                <button type="button" className={estilos.quitar} onClick={quitar}>
                  Quitar del expediente
                </button>
              )}
              <button type="button" className={estilos.secundario} onClick={onCerrar}>
                Cancelar
              </button>
              <button type="submit" className={estilos.primario}>
                Guardar
              </button>
            </>
          ) : (
            <button type="button" className={estilos.secundario} onClick={onCerrar}>
              Cerrar
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}

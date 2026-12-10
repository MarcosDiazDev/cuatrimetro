import { useEffect, useId, useRef, useState } from 'react';
import pensum from '../../data/pensum.json';
import { ESTADOS, indicePorCodigo } from '../../domain/pensum.js';
import {
  DIAS,
  MODALIDADES,
  agruparEventosPorFecha,
  construirSeccion,
  cursadasSinNotas,
  detectarChoques,
  diasHasta,
  entradasHorario,
  entradasPorDia,
  etiquetaDia,
  etiquetaModalidad,
  eventosEvaluaciones,
  eventosPrioritarios,
  eventosVencidos,
  formularioSeccionInicial,
  parsearHorarioPegado,
  proximoEventoPendiente,
  proximosEventos,
  resumenSemana,
  textoICS,
  validarSeccion,
} from '../../domain/horario.js';
import { descargarHorario } from '../../storage/archivos.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { Pagina } from '../components/Pagina.jsx';
import { Enlace } from '../router/Enlace.jsx';
import estilos from './Horario.module.css';

/** Identificador único para una sección nueva. */
function nuevoId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `sec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
}

/** Fecha AAAA-MM-DD como texto corto en español, sin perder el día por zona horaria. */
function formatearFecha(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia, 12).toLocaleDateString('es-DO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** Cuenta regresiva en palabras para una fecha AAAA-MM-DD. */
function textoCuenta(fecha) {
  const dias = diasHasta(fecha);
  if (dias === null) return '';
  if (dias < 0) return `venció hace ${Math.abs(dias)} día${Math.abs(dias) === 1 ? '' : 's'}`;
  if (dias === 0) return 'es hoy';
  if (dias === 1) return 'es mañana';
  return `faltan ${dias} días`;
}

function Campo({ id, etiqueta, error, children }) {
  return (
    <div className={estilos.campo}>
      <label className={estilos.etiqueta} htmlFor={id}>
        {etiqueta}
      </label>
      {children}
      {error && (
        <span id={`${id}-error`} className={estilos.errorCampo}>
          {error}
        </span>
      )}
    </div>
  );
}

/** Formulario modal para agregar o editar una sección de una materia. */
function EditorSeccion({ codigo, materia, seccion, onGuardar, onCerrar }) {
  const dialogo = useRef(null);
  const base = useId();
  const [formulario, setFormulario] = useState(() => formularioSeccionInicial(seccion));
  const [intentado, setIntentado] = useState(false);
  const { valida, errores } = validarSeccion(formulario);
  const mostrarError = (campo) => (intentado ? errores[campo] : undefined);

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento && !elemento.open) elemento.showModal();
  }, []);

  const cambiar = (campo) => (evento) => {
    const { value } = evento.target;
    setFormulario((actual) => ({ ...actual, [campo]: value }));
  };

  const cambiarBloque = (indice, campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      horarios: actual.horarios.map((bloque, i) =>
        i === indice ? { ...bloque, [campo]: valor } : bloque,
      ),
    }));
  };

  const agregarBloque = () => {
    setFormulario((actual) => ({
      ...actual,
      horarios: [...actual.horarios, { dia: '', inicio: '', fin: '' }],
    }));
  };

  const quitarBloque = (indice) => {
    setFormulario((actual) => ({
      ...actual,
      horarios: actual.horarios.filter((_, i) => i !== indice),
    }));
  };

  const enviar = (evento) => {
    evento.preventDefault();
    setIntentado(true);
    if (!valida) return;
    onGuardar(construirSeccion(formulario, seccion?.id ?? nuevoId()));
  };

  const nombre = materia?.nombre ?? codigo;

  return (
    <dialog
      ref={dialogo}
      className={estilos.dialogo}
      aria-labelledby={`${base}-titulo`}
      onCancel={(evento) => {
        evento.preventDefault();
        onCerrar();
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <form className={estilos.panelDialogo} onSubmit={enviar} noValidate>
        <header className={estilos.cabeceraDialogo}>
          <p className={estilos.codigoDialogo}>{codigo}</p>
          <h2 id={`${base}-titulo`} className={estilos.tituloDialogo}>
            {seccion ? 'Editar sección' : 'Nueva sección'}
          </h2>
          <p className={estilos.ayudaDialogo}>{nombre}</p>
        </header>

        <div className={estilos.cuerpoDialogo}>
          <div className={estilos.rejillaCampos}>
            <Campo id={`${base}-profesor`} etiqueta="Profesor (opcional)">
              <input
                id={`${base}-profesor`}
                className={estilos.input}
                type="text"
                value={formulario.profesor}
                onChange={cambiar('profesor')}
              />
            </Campo>

            <Campo id={`${base}-modalidad`} etiqueta="Modalidad" error={mostrarError('modalidad')}>
              <select
                id={`${base}-modalidad`}
                className={estilos.input}
                value={formulario.modalidad}
                onChange={cambiar('modalidad')}
                aria-invalid={Boolean(mostrarError('modalidad'))}
                aria-describedby={mostrarError('modalidad') ? `${base}-modalidad-error` : undefined}
              >
                <option value="">Elige…</option>
                {MODALIDADES.map(({ valor, etiqueta }) => (
                  <option key={valor} value={valor}>
                    {etiqueta}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo id={`${base}-aula`} etiqueta="Aula o enlace (opcional)">
              <input
                id={`${base}-aula`}
                className={estilos.input}
                type="text"
                value={formulario.aula}
                onChange={cambiar('aula')}
              />
            </Campo>
          </div>

          <fieldset className={estilos.horariosCampo}>
            <legend className={estilos.etiqueta}>Bloques de clase</legend>
            <div className={estilos.listaBloques}>
              {formulario.horarios.map((bloque, indice) => {
                const ids = `${base}-bloque-${indice}`;
                return (
                  <div className={estilos.bloqueFormulario} key={ids}>
                    <Campo
                      id={`${ids}-dia`}
                      etiqueta="Día"
                      error={mostrarError(`horarios.${indice}.dia`)}
                    >
                      <select
                        id={`${ids}-dia`}
                        className={estilos.input}
                        value={bloque.dia}
                        onChange={(evento) => cambiarBloque(indice, 'dia', evento.target.value)}
                        aria-invalid={Boolean(mostrarError(`horarios.${indice}.dia`))}
                      >
                        <option value="">Elige…</option>
                        {DIAS.map(({ valor, etiqueta }) => (
                          <option key={valor} value={String(valor)}>
                            {etiqueta}
                          </option>
                        ))}
                      </select>
                    </Campo>
                    <Campo
                      id={`${ids}-inicio`}
                      etiqueta="Inicio"
                      error={mostrarError(`horarios.${indice}.inicio`)}
                    >
                      <input
                        id={`${ids}-inicio`}
                        className={estilos.input}
                        type="time"
                        value={bloque.inicio}
                        onChange={(evento) => cambiarBloque(indice, 'inicio', evento.target.value)}
                        aria-invalid={Boolean(mostrarError(`horarios.${indice}.inicio`))}
                      />
                    </Campo>
                    <Campo
                      id={`${ids}-fin`}
                      etiqueta="Fin"
                      error={mostrarError(`horarios.${indice}.fin`)}
                    >
                      <input
                        id={`${ids}-fin`}
                        className={estilos.input}
                        type="time"
                        value={bloque.fin}
                        onChange={(evento) => cambiarBloque(indice, 'fin', evento.target.value)}
                        aria-invalid={Boolean(mostrarError(`horarios.${indice}.fin`))}
                      />
                    </Campo>
                    <button
                      type="button"
                      className={estilos.btnQuitarBloque}
                      onClick={() => quitarBloque(indice)}
                      disabled={formulario.horarios.length === 1}
                      aria-label={`Quitar bloque ${indice + 1}`}
                    >
                      Quitar
                    </button>
                  </div>
                );
              })}
            </div>
            {mostrarError('horarios') && (
              <p className={estilos.errorCampo}>{mostrarError('horarios')}</p>
            )}
            <button type="button" className={estilos.btnSecundario} onClick={agregarBloque}>
              Agregar bloque
            </button>
          </fieldset>
        </div>

        <footer className={estilos.accionesDialogo}>
          <button type="button" className={estilos.btnSecundario} onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className={estilos.btnPrimario}>
            Guardar sección
          </button>
        </footer>
      </form>
    </dialog>
  );
}

/** Página de horario: secciones por materia, choques, semana y calendario. */
export function Horario() {
  const { datos, dispatch } = useExpediente();
  const [editando, setEditando] = useState(null);
  const [mensajeExportacion, setMensajeExportacion] = useState(null);
  const [materiaImportar, setMateriaImportar] = useState('');
  const [horarioPegado, setHorarioPegado] = useState('');
  const [errorImportar, setErrorImportar] = useState(null);
  const [mensajeImportar, setMensajeImportar] = useState(null);
  const { materias } = pensum;
  const indice = indicePorCodigo(materias);

  const cursadas = datos.materiasCursadas.filter(
    (cursada) => cursada.estado === ESTADOS.EN_CURSO || (cursada.secciones?.length ?? 0) > 0,
  );
  const importables = datos.materiasCursadas.filter(
    (cursada) => cursada.estado === ESTADOS.EN_CURSO,
  );
  const entradas = entradasHorario(datos.materiasCursadas, materias);
  const choques = detectarChoques(entradas);
  const sinNotas = cursadasSinNotas(datos.materiasCursadas);
  const eventos = eventosEvaluaciones(datos.materiasCursadas, materias);
  const hoy = new Date();
  const pendientes = eventos.filter((evento) => evento.pendiente);
  const proximos = proximosEventos(pendientes, hoy, 8);
  const prioridades = eventosPrioritarios(eventos, hoy, 5);
  const vencidos = eventosVencidos(eventos, hoy);
  const proximo = proximoEventoPendiente(eventos, hoy);
  const resumen = resumenSemana(entradas, eventos);
  const grupos = entradasPorDia(entradas);
  const idsEnChoque = new Set(choques.flatMap((choque) => [choque.a.id, choque.b.id]));

  const guardarSeccion = (codigo, seccionNueva) => {
    const cursada = datos.materiasCursadas.find((materia) => materia.codigo === codigo);
    const existe = (cursada?.secciones ?? []).some((seccion) => seccion.id === seccionNueva.id);
    dispatch(
      existe
        ? {
            tipo: ACCIONES.ACTUALIZAR_SECCION,
            codigo,
            seccionId: seccionNueva.id,
            cambios: seccionNueva,
          }
        : { tipo: ACCIONES.AGREGAR_SECCION, codigo, seccion: seccionNueva },
    );
    setEditando(null);
  };

  const elegirSeccion = (codigo, seccionId) => {
    dispatch({ tipo: ACCIONES.ELEGIR_SECCION, codigo, seccionId });
  };

  const quitarSeccion = (codigo, seccion) => {
    const nombre = indice.get(codigo)?.nombre ?? codigo;
    if (
      !window.confirm(
        `¿Quitar la sección de ${nombre} del ${etiquetaDia(seccion.horarios[0]?.dia)}?`,
      )
    ) {
      return;
    }
    dispatch({ tipo: ACCIONES.QUITAR_SECCION, codigo, seccionId: seccion.id });
  };

  const exportar = () => {
    if (entradas.length === 0 && eventos.length === 0) {
      setMensajeExportacion('Elige una sección o agrega una evaluación con fecha para exportar.');
      return;
    }
    descargarHorario(textoICS(entradas, { eventos }));
    setMensajeExportacion('Calendario descargado. Impórtalo en Google Calendar.');
  };

  const importarHorarioPegado = (evento) => {
    evento.preventDefault();
    setErrorImportar(null);
    setMensajeImportar(null);

    if (!materiaImportar) {
      setErrorImportar('Elige la materia a la que pertenece el horario.');
      return;
    }

    const resultado = parsearHorarioPegado(horarioPegado);
    if (!resultado.valido) {
      setErrorImportar(resultado.errores.join(' '));
      return;
    }

    const nombre = indice.get(materiaImportar)?.nombre ?? materiaImportar;
    dispatch({
      tipo: ACCIONES.AGREGAR_SECCION,
      codigo: materiaImportar,
      seccion: {
        id: nuevoId(),
        profesor: '',
        modalidad: 'presencial',
        aula: '',
        horarios: resultado.bloques,
      },
    });
    setHorarioPegado('');
    setMensajeImportar(
      `Se agregó una sección de ${nombre} con ${resultado.bloques.length} bloque${
        resultado.bloques.length === 1 ? '' : 's'
      }.`,
    );
  };

  return (
    <Pagina
      titulo="Horario y calendario"
      descripcion="Compara secciones, detecta choques y lleva tus clases y entregas a Google Calendar."
      acciones={
        <button
          type="button"
          className={estilos.btnPrimario}
          onClick={exportar}
          disabled={entradas.length === 0 && eventos.length === 0}
        >
          Exportar a Google Calendar
        </button>
      }
    >
      <section className={estilos.resumen} aria-label="Resumen del horario">
        <div>
          <span className={estilos.resumenValor}>{entradas.length}</span>
          <span className={estilos.resumenEtiqueta}>clases por semana</span>
        </div>
        <div>
          <span className={estilos.resumenValor}>{choques.length}</span>
          <span className={estilos.resumenEtiqueta}>choques</span>
        </div>
        <div>
          <span className={estilos.resumenValor}>{pendientes.length}</span>
          <span className={estilos.resumenEtiqueta}>evaluaciones pendientes</span>
        </div>
        <div>
          <span className={estilos.resumenValor}>{resumen.clases}</span>
          <span className={estilos.resumenEtiqueta}>bloques esta semana</span>
        </div>
      </section>

      {proximo && (
        <section
          className={estilos.cuentaRegresiva}
          aria-labelledby="horario-proxima"
          role="status"
        >
          <p className={estilos.cuentaEtiqueta}>Próxima evaluación</p>
          <h2 id="horario-proxima" className={estilos.cuentaTitulo}>
            {proximo.nombre || proximo.tipo} · {proximo.materia}
          </h2>
          <p className={estilos.cuentaDetalle}>
            {formatearFecha(proximo.fecha)} · {textoCuenta(proximo.fecha)} · {proximo.posibles}{' '}
            puntos en juego
          </p>
        </section>
      )}

      {vencidos.length > 0 && (
        <section className={estilos.alertaVencidas} role="alert" aria-labelledby="horario-vencidas">
          <h2 id="horario-vencidas">
            {vencidos.length === 1
              ? 'Tienes una evaluación vencida sin resultado'
              : `Tienes ${vencidos.length} evaluaciones vencidas sin resultado`}
          </h2>
          <ul>
            {vencidos.map((evento) => (
              <li key={evento.id}>
                {evento.materia} · {evento.nombre || evento.tipo} · {formatearFecha(evento.fecha)}
              </li>
            ))}
          </ul>
          <Enlace href="/" className={estilos.enlaceAlerta}>
            Registrar resultados en el pensum
          </Enlace>
        </section>
      )}

      {choques.length > 0 && (
        <section className={estilos.alerta} role="alert" aria-labelledby="horario-choques">
          <h2 id="horario-choques">Hay choques de horario</h2>
          <ul>
            {choques.map((choque) => (
              <li key={`${choque.a.id}-${choque.b.id}`}>
                {choque.a.materia} y {choque.b.materia}, {etiquetaDia(choque.dia).toLowerCase()} de{' '}
                {choque.inicio} a {choque.fin}.
              </li>
            ))}
          </ul>
        </section>
      )}

      {sinNotas.length > 0 && (
        <section className={estilos.alertaNotas} role="status" aria-labelledby="horario-sin-notas">
          <h2 id="horario-sin-notas">Notas sin registrar</h2>
          <p>
            {sinNotas.length === 1
              ? 'Una materia en curso todavía no tiene ninguna nota registrada.'
              : `${sinNotas.length} materias en curso todavía no tienen ninguna nota registrada.`}{' '}
            Anota al menos una evaluación para que los promedios y la beca reflejen tu avance.
          </p>
          <ul>
            {sinNotas.map((cursada) => (
              <li key={cursada.codigo}>
                <span className={estilos.codigoAlerta}>{cursada.codigo}</span>{' '}
                {indice.get(cursada.codigo)?.nombre ?? 'Materia sin nombre'}
              </li>
            ))}
          </ul>
          <Enlace href="/" className={estilos.enlaceAlerta}>
            Registrar notas en el pensum
          </Enlace>
        </section>
      )}

      {mensajeExportacion && (
        <p className={estilos.mensaje} role="status">
          {mensajeExportacion}
        </p>
      )}

      <section className={estilos.tarjeta} aria-labelledby="horario-importar">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="horario-importar" className={estilos.tituloTarjeta}>
            Importar horario pegado
          </h2>
          <p className={estilos.ayuda}>
            Pega una línea por bloque, por ejemplo «Lunes 08:00-09:30». Se crea una sección
            presencial con esos bloques.
          </p>
        </div>
        {importables.length === 0 ? (
          <p className={estilos.vacioTexto}>
            Necesitas al menos una materia en curso para importar su horario.
          </p>
        ) : (
          <form className={estilos.formularioImportar} onSubmit={importarHorarioPegado} noValidate>
            <div className={estilos.camposImportar}>
              <Campo id="horario-importar-materia" etiqueta="Materia">
                <select
                  id="horario-importar-materia"
                  className={estilos.input}
                  value={materiaImportar}
                  onChange={(evento) => {
                    setMateriaImportar(evento.target.value);
                    setErrorImportar(null);
                    setMensajeImportar(null);
                  }}
                >
                  <option value="">Elige…</option>
                  {importables.map((cursada) => (
                    <option key={cursada.codigo} value={cursada.codigo}>
                      {cursada.codigo} · {indice.get(cursada.codigo)?.nombre ?? 'Materia'}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo id="horario-importar-texto" etiqueta="Horario pegado">
                <textarea
                  id="horario-importar-texto"
                  className={`${estilos.input} ${estilos.textarea}`}
                  rows={4}
                  value={horarioPegado}
                  placeholder={'Lunes 08:00-09:30\nMiércoles 10:00-11:30'}
                  onChange={(evento) => {
                    setHorarioPegado(evento.target.value);
                    setErrorImportar(null);
                    setMensajeImportar(null);
                  }}
                />
              </Campo>
            </div>
            {errorImportar && (
              <p className={estilos.errorCampo} role="alert">
                {errorImportar}
              </p>
            )}
            {mensajeImportar && (
              <p className={estilos.mensaje} role="status">
                {mensajeImportar}
              </p>
            )}
            <div className={estilos.accionesImportar}>
              <button
                type="submit"
                className={estilos.btnPrimario}
                disabled={horarioPegado.trim() === ''}
              >
                Importar sección
              </button>
            </div>
          </form>
        )}
      </section>

      <section className={estilos.tarjeta} aria-labelledby="horario-materias">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="horario-materias" className={estilos.tituloTarjeta}>
            Mis materias y secciones
          </h2>
          <p className={estilos.ayuda}>
            Agrega las secciones que estás considerando y elige una para armar tu semana.
          </p>
        </div>

        {cursadas.length === 0 ? (
          <div className={estilos.vacio}>
            <p>Todavía no tienes materias en curso con horario.</p>
            <Enlace href="/" className={estilos.btnSecundario}>
              Ir al pensum
            </Enlace>
          </div>
        ) : (
          <div className={estilos.materias}>
            {cursadas.map((cursada) => {
              const materia = indice.get(cursada.codigo);
              const nombre = materia?.nombre ?? cursada.codigo;
              const secciones = cursada.secciones ?? [];
              return (
                <article className={estilos.materia} key={cursada.codigo}>
                  <header className={estilos.cabeceraMateria}>
                    <div>
                      <p className={estilos.codigoMateria}>{cursada.codigo}</p>
                      <h3 className={estilos.nombreMateria}>{nombre}</h3>
                    </div>
                    <button
                      type="button"
                      className={estilos.btnSecundario}
                      onClick={() => setEditando({ codigo: cursada.codigo, seccion: null })}
                    >
                      Agregar sección
                    </button>
                  </header>

                  {secciones.length === 0 ? (
                    <p className={estilos.ayuda}>Sin secciones todavía.</p>
                  ) : (
                    <div
                      className={estilos.listaSecciones}
                      role="radiogroup"
                      aria-label={`Secciones de ${nombre}`}
                    >
                      {secciones.map((seccion) => {
                        const elegida = cursada.seccionElegida === seccion.id;
                        const candidatas = entradasHorario(
                          [
                            {
                              ...cursada,
                              seccionElegida: seccion.id,
                              secciones: [seccion],
                            },
                          ],
                          materias,
                        );
                        const otras = entradas.filter(
                          (entrada) => entrada.codigo !== cursada.codigo,
                        );
                        const choquesCandidata = detectarChoques([...otras, ...candidatas]);
                        const idRadio = `seccion-${cursada.codigo}-${seccion.id}`;
                        return (
                          <div className={estilos.seccion} data-elegida={elegida} key={seccion.id}>
                            <div className={estilos.seccionPrincipal}>
                              <label className={estilos.radioSeccion} htmlFor={idRadio}>
                                <input
                                  id={idRadio}
                                  type="radio"
                                  name={`seccion-${cursada.codigo}`}
                                  checked={elegida}
                                  onChange={() => elegirSeccion(cursada.codigo, seccion.id)}
                                />
                                <span>{elegida ? 'Elegida' : 'Elegir'}</span>
                              </label>

                              <div className={estilos.detalleSeccion}>
                                <p className={estilos.datosSeccion}>
                                  {seccion.profesor || 'Sin profesor'} ·{' '}
                                  {etiquetaModalidad(seccion.modalidad)} ·{' '}
                                  {seccion.aula || 'Sin aula'}
                                </p>
                                <ul className={estilos.bloquesSeccion}>
                                  {seccion.horarios.map((bloque, indice) => (
                                    <li key={`${seccion.id}-${indice}`}>
                                      {etiquetaDia(bloque.dia)} · {bloque.inicio}–{bloque.fin}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className={estilos.accionesSeccion}>
                                <button
                                  type="button"
                                  className={estilos.btnSecundario}
                                  onClick={() => setEditando({ codigo: cursada.codigo, seccion })}
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  className={estilos.btnQuitar}
                                  onClick={() => quitarSeccion(cursada.codigo, seccion)}
                                >
                                  Quitar
                                </button>
                              </div>
                            </div>

                            {choquesCandidata.length > 0 && (
                              <p className={estilos.avisoChoque}>
                                {choquesCandidata.length} choque
                                {choquesCandidata.length === 1 ? '' : 's'} con las otras secciones
                                elegidas.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className={estilos.tarjeta} aria-labelledby="horario-semana">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="horario-semana" className={estilos.tituloTarjeta}>
            Semana tipo
          </h2>
          <p className={estilos.ayuda}>
            Del {formatearFecha(resumen.inicio)} al {formatearFecha(resumen.fin)}: {resumen.clases}{' '}
            bloques de clase y {resumen.eventos.length} evaluaciones.
          </p>
        </div>
        <div className={estilos.semana}>
          {grupos.map((grupo) => (
            <div className={estilos.dia} key={grupo.dia}>
              <h3 className={estilos.nombreDia}>{grupo.etiqueta}</h3>
              {grupo.entradas.length === 0 ? (
                <p className={estilos.diaLibre}>Libre</p>
              ) : (
                <ul className={estilos.clasesDia}>
                  {grupo.entradas.map((entrada) => (
                    <li
                      className={estilos.clase}
                      data-choque={idsEnChoque.has(entrada.id)}
                      key={entrada.id}
                    >
                      <span className={estilos.horaClase}>
                        {entrada.inicio}–{entrada.fin}
                      </span>
                      <strong>{entrada.materia}</strong>
                      <span className={estilos.lugarClase}>
                        {entrada.aula || etiquetaModalidad(entrada.modalidad)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className={estilos.tarjeta} aria-labelledby="horario-prioridades">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="horario-prioridades" className={estilos.tituloTarjeta}>
            Prioridades
          </h2>
          <p className={estilos.ayuda}>
            Lo pendiente que más pesa: primero las vencidas y luego las fechas con más puntos en
            juego.
          </p>
        </div>
        {prioridades.length === 0 ? (
          <p className={estilos.vacioTexto}>
            Sin evaluaciones pendientes. Agrega fechas desde el panel de cada materia.
          </p>
        ) : (
          <ol className={estilos.prioridades}>
            {prioridades.map((evento) => (
              <li key={evento.id} className={estilos.prioridad}>
                <span className={estilos.prioridadPuntos}>{evento.posibles} pts</span>
                <span className={estilos.prioridadNombre}>
                  {evento.materia} · {evento.nombre || evento.tipo}
                </span>
                <span className={evento.vencida ? estilos.prioridadVencida : estilos.prioridadDias}>
                  {textoCuenta(evento.fecha)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className={estilos.tarjeta} aria-labelledby="horario-eventos">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="horario-eventos" className={estilos.tituloTarjeta}>
            Entregas y parciales
          </h2>
          <p className={estilos.ayuda}>
            Las próximas evaluaciones pendientes con fecha de tus materias registradas.
          </p>
        </div>
        {proximos.length === 0 ? (
          <p className={estilos.vacioTexto}>
            No hay evaluaciones próximas. Agrega fechas desde el panel de cada materia.
          </p>
        ) : (
          <div className={estilos.eventos}>
            {agruparEventosPorFecha(proximos).map(({ fecha, eventos: delDia }) => (
              <div className={estilos.grupoEventos} key={fecha}>
                <h3 className={estilos.fechaEvento}>{formatearFecha(fecha)}</h3>
                <ul>
                  {delDia.map((evento) => (
                    <li key={evento.id}>
                      <span>{evento.materia}</span> · {evento.nombre || evento.tipo}
                      {evento.periodo && (
                        <span className={estilos.periodoEvento}> · periodo {evento.periodo}</span>
                      )}
                      <span className={estilos.puntosEvento}> · {evento.posibles} pts</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {editando && (
        <EditorSeccion
          key={`${editando.codigo}-${editando.seccion?.id ?? 'nueva'}`}
          codigo={editando.codigo}
          materia={indice.get(editando.codigo)}
          seccion={editando.seccion}
          onGuardar={(seccion) => guardarSeccion(editando.codigo, seccion)}
          onCerrar={() => setEditando(null)}
        />
      )}
    </Pagina>
  );
}

import { useState } from 'react';
import {
  asistente,
  CARGAS,
  clasificarDisponibilidad,
  CUATRIMESTRES_POR_ANO,
  datosMapa,
  progreso,
  proyeccionGraduacion,
  rutaCritica,
} from '../../domain/proyeccion.js';
import estilos from './PanelProyeccion.module.css';

const VISTAS = [
  { id: 'disponibles', etiqueta: 'Disponibles' },
  { id: 'ruta', etiqueta: 'Ruta crítica' },
  { id: 'mapa', etiqueta: 'Mapa' },
  { id: 'proyeccion', etiqueta: 'Graduación' },
  { id: 'asistente', etiqueta: 'Asistente' },
];

const ETIQUETAS_CARGA = { baja: 'Baja', media: 'Media', alta: 'Alta' };

/** Formatea un número a n decimales, o "—" si no hay dato. */
function fmt(valor, decimales = 0) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

/** Barra de avance con su etiqueta y sus números. */
function BarraProgreso({ etiqueta, actual, total, unidad, porcentaje }) {
  return (
    <div className={estilos.barra}>
      <div className={estilos.barraTexto}>
        <span className={estilos.barraEtiqueta}>{etiqueta}</span>
        <span className={estilos.barraValor}>
          {actual} / {total} {unidad}
        </span>
      </div>
      <div
        className={estilos.barraPista}
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcentaje}
      >
        <span className={estilos.barraRelleno} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}

/** Lista de materias con su detalle a la derecha. */
function ListaMaterias({ items, detalle }) {
  if (items.length === 0) {
    return <p className={estilos.vacio}>Nada por aquí.</p>;
  }
  return (
    <ul className={estilos.lista}>
      {items.map(({ materia, ...resto }) => (
        <li key={materia.codigo} className={estilos.item}>
          <span className={estilos.codigo}>{materia.codigo}</span>
          <span className={estilos.nombre}>{materia.nombre}</span>
          <span className={estilos.detalle}>{detalle(materia, resto)}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Panel de proyección y selección de materias (Fase 5): avance en créditos y
 * pasantía, materias disponibles y bloqueadas, ruta crítica, mapa de
 * prerrequisitos, proyección de graduación y asistente con Plan A y Plan B.
 */
export function PanelProyeccion({
  cursadas = [],
  materias = [],
  horasPasantia = 400,
  horasPasantiaAcumuladas = 0,
  onCambiarPasantia,
}) {
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState('disponibles');
  const [cargaMaxima, setCargaMaxima] = useState(CARGAS.media);
  const [modo, setModo] = useState('avance');
  const [horasTexto, setHorasTexto] = useState(String(horasPasantiaAcumuladas));

  const avance = progreso(cursadas, materias, {
    horasPasantia,
    horasPasantiaAcumuladas,
  });
  const disponibilidad = clasificarDisponibilidad(cursadas, materias);
  const disponibles = disponibilidad.filter((m) => m.disponible);
  const bloqueadas = disponibilidad.filter((m) => !m.disponible);
  const ruta = rutaCritica(cursadas, materias);
  const mapa = datosMapa(cursadas, materias);
  const proyeccion = proyeccionGraduacion(cursadas, materias, {
    horasPasantia,
    horasPasantiaAcumuladas,
  });
  const seleccion = asistente(cursadas, materias, { cargaMaxima, modo });

  const guardarHoras = () => {
    const horas = parseFloat(horasTexto);
    if (!Number.isFinite(horas) || horas < 0) return;
    onCambiarPasantia?.(horas);
  };

  // ── Mapa: posiciones de los nodos y sus aristas ──
  const columnas = mapa.nodos.length === 0 ? 0 : Math.max(...mapa.nodos.map((n) => n.col), 0) + 1;
  const filas = mapa.nodos.length === 0 ? 0 : Math.max(...mapa.nodos.map((n) => n.fila), 0) + 1;
  const NODO_ANCHO = 108;
  const NODO_ALTO = 28;
  const PASO_X = 140;
  const PASO_Y = 40;
  const MARGEN_X = 10;
  const MARGEN_Y = 26;
  const anchoMapa = MARGEN_X * 2 + (columnas - 1) * PASO_X + NODO_ANCHO;
  const altoMapa = MARGEN_Y * 2 + (filas - 1) * PASO_Y + NODO_ALTO;
  const posiciones = new Map(
    mapa.nodos.map((nodo) => [
      nodo.codigo,
      {
        x: MARGEN_X + nodo.col * PASO_X,
        y: MARGEN_Y + nodo.fila * PASO_Y,
      },
    ]),
  );

  const creditosPlanA = seleccion.planA.reduce((s, i) => s + i.materia.creditos, 0);
  const sinCalificadas = cursadas.length === 0;

  return (
    <section className={estilos.panel} aria-label="Proyección y selección de materias">
      <button
        type="button"
        className={estilos.cabecera}
        aria-expanded={abierto}
        aria-controls="panel-proyeccion-cuerpo"
        onClick={() => setAbierto((v) => !v)}
        id="panel-proyeccion-toggle"
      >
        <span className={estilos.tituloPanel}>Proyección y selección</span>

        <div className={estilos.resumenRapido}>
          <span className={estilos.metricaRapida}>
            <span className={estilos.valorRapido}>
              {avance.creditos.aprobados}/{avance.creditos.total}
            </span>
            <span className={estilos.labelRapido}>créditos</span>
          </span>
          <span className={estilos.separadorRapido} />
          <span className={estilos.metricaRapida}>
            <span className={estilos.valorRapido}>{avance.creditos.porcentaje}%</span>
            <span className={estilos.labelRapido}>avance</span>
          </span>
          <span className={estilos.separadorRapido} />
          <span className={estilos.metricaRapida}>
            <span className={estilos.valorRapido}>{disponibles.length}</span>
            <span className={estilos.labelRapido}>disponibles</span>
          </span>
          <span className={estilos.separadorRapido} />
          <span className={estilos.metricaRapida}>
            <span className={estilos.valorRapido}>
              {proyeccion.proyecciones.media?.etiqueta ?? '—'}
            </span>
            <span className={estilos.labelRapido}>graduación</span>
          </span>
        </div>

        <span className={estilos.chevron} aria-hidden="true">
          {abierto ? '▲' : '▼'}
        </span>
      </button>

      {abierto && (
        <div id="panel-proyeccion-cuerpo" className={estilos.cuerpo}>
          {/* ── Barra de progreso: créditos y pasantía ── */}
          <div className={estilos.barras}>
            <BarraProgreso
              etiqueta="Créditos aprobados"
              actual={avance.creditos.aprobados}
              total={avance.creditos.total}
              unidad="créditos"
              porcentaje={avance.creditos.porcentaje}
            />
            <BarraProgreso
              etiqueta="Horas de pasantía"
              actual={avance.pasantia.acumuladas}
              total={avance.pasantia.total}
              unidad="h"
              porcentaje={avance.pasantia.porcentaje}
            />
            <div className={estilos.formPasantia}>
              <label className={estilos.label} htmlFor="proy-pasantia">
                Horas acumuladas
              </label>
              <input
                id="proy-pasantia"
                type="number"
                min="0"
                className={estilos.input}
                value={horasTexto}
                onChange={(e) => setHorasTexto(e.target.value)}
              />
              <button
                type="button"
                className={estilos.btnSecundario}
                onClick={guardarHoras}
                id="proy-pasantia-guardar"
              >
                Guardar horas
              </button>
            </div>
          </div>

          {/* ── Selector de vista ── */}
          <div className={estilos.vistas} role="group" aria-label="Secciones de proyección">
            {VISTAS.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                className={`${estilos.vistaBoton} ${vista === opcion.id ? estilos.vistaActiva : ''}`}
                aria-pressed={vista === opcion.id}
                onClick={() => setVista(opcion.id)}
                id={`proy-vista-${opcion.id}`}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>

          {/* ── Disponibles y bloqueadas ── */}
          {vista === 'disponibles' && (
            <div className={estilos.dosColumnas}>
              <section aria-label="Materias disponibles">
                <h3 className={estilos.subtitulo}>
                  Disponibles <span className={estilos.contador}>{disponibles.length}</span>
                </h3>
                <p className={estilos.ayuda}>
                  Tienen todos sus prerrequisitos y correquisitos cubiertos.
                </p>
                <ListaMaterias
                  items={disponibles}
                  detalle={(materia) => `${materia.creditos} cr.`}
                />
              </section>
              <section aria-label="Materias bloqueadas">
                <h3 className={estilos.subtitulo}>
                  Bloqueadas <span className={estilos.contador}>{bloqueadas.length}</span>
                </h3>
                <p className={estilos.ayuda}>Falta aprobar o llevar alguna materia previa.</p>
                <ListaMaterias
                  items={bloqueadas}
                  detalle={(_materia, resto) =>
                    `Falta ${[...resto.faltanPrereqs, ...(resto.faltanCorreqs ?? [])].join(', ')}`
                  }
                />
              </section>
            </div>
          )}

          {/* ── Ruta crítica ── */}
          {vista === 'ruta' && (
            <section aria-label="Ruta crítica">
              <h3 className={estilos.subtitulo}>Ruta crítica e importancia</h3>
              <p className={estilos.ayuda}>
                Ordenadas por cuánto alargan la carrera. La importancia cuenta las materias que
                dependen de cada una, directa o indirectamente.
              </p>
              <ul className={estilos.lista}>
                {ruta.slice(0, 15).map(({ materia, profundidad, importancia }) => (
                  <li key={materia.codigo} className={estilos.item}>
                    <span className={estilos.codigo}>{materia.codigo}</span>
                    <span className={estilos.nombre}>{materia.nombre}</span>
                    <span className={estilos.insignia}>
                      {profundidad} {profundidad === 1 ? 'paso' : 'pasos'}
                    </span>
                    <span className={estilos.insignia}>
                      {importancia} {importancia === 1 ? 'dependiente' : 'dependientes'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── Mapa de prerrequisitos ── */}
          {vista === 'mapa' && (
            <section aria-label="Mapa de prerrequisitos">
              <h3 className={estilos.subtitulo}>Mapa de prerrequisitos</h3>
              <p className={estilos.ayuda}>
                Cada columna es un cuatrimestre del pensum y cada flecha, un prerrequisito.
              </p>
              <div className={estilos.mapaScroll}>
                <svg
                  className={estilos.mapa}
                  viewBox={`0 0 ${anchoMapa} ${altoMapa}`}
                  role="img"
                  aria-label="Grafo de prerrequisitos del pensum"
                >
                  <defs>
                    <marker
                      id="proy-flecha"
                      viewBox="0 0 8 8"
                      refX="7"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M0,0 L8,4 L0,8 Z" className={estilos.flechaCabeza} />
                    </marker>
                  </defs>
                  {mapa.aristas.map(({ desde, hasta }) => {
                    const origen = posiciones.get(desde);
                    const destino = posiciones.get(hasta);
                    if (!origen || !destino) return null;
                    return (
                      <line
                        key={`${desde}-${hasta}`}
                        x1={origen.x + NODO_ANCHO}
                        y1={origen.y + NODO_ALTO / 2}
                        x2={destino.x}
                        y2={destino.y + NODO_ALTO / 2}
                        className={estilos.arista}
                        markerEnd="url(#proy-flecha)"
                      />
                    );
                  })}
                  {mapa.nodos.map((nodo) => {
                    const posicion = posiciones.get(nodo.codigo);
                    return (
                      <g key={nodo.codigo}>
                        <title>{`${nodo.codigo} · ${nodo.nombre}`}</title>
                        <rect
                          x={posicion.x}
                          y={posicion.y}
                          width={NODO_ANCHO}
                          height={NODO_ALTO}
                          rx={6}
                          className={estilos.nodo}
                          data-estado={nodo.estado}
                        />
                        <text
                          x={posicion.x + NODO_ANCHO / 2}
                          y={posicion.y + NODO_ALTO / 2 + 3}
                          textAnchor="middle"
                          className={estilos.nodoTexto}
                        >
                          {nodo.codigo}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <ul className={estilos.leyenda} aria-label="Leyenda del mapa">
                <li data-estado="aprobada">Aprobada</li>
                <li data-estado="en-curso">En curso</li>
                <li data-estado="disponible">Disponible</li>
                <li data-estado="pendiente">Bloqueada</li>
              </ul>
            </section>
          )}

          {/* ── Proyección de graduación ── */}
          {vista === 'proyeccion' && (
            <section aria-label="Proyección de graduación">
              <h3 className={estilos.subtitulo}>Proyección de graduación</h3>
              <p className={estilos.ayuda}>
                Con {proyeccion.creditosPendientes} créditos pendientes y {CUATRIMESTRES_POR_ANO}{' '}
                cuatrimestres al año.
              </p>
              <table className={estilos.tabla}>
                <thead>
                  <tr>
                    <th scope="col">Ritmo</th>
                    <th scope="col">Créditos</th>
                    <th scope="col">Cuatrimestres</th>
                    <th scope="col">Años</th>
                    <th scope="col">Graduación</th>
                  </tr>
                </thead>
                <tbody>
                  {['baja', 'media', 'alta'].map((nombre) => {
                    const fila = proyeccion.proyecciones[nombre];
                    return (
                      <tr key={nombre}>
                        <th scope="row">{ETIQUETAS_CARGA[nombre]}</th>
                        <td>{fila.carga}</td>
                        <td>{fila.cuatrimestres}</td>
                        <td>{fmt(fila.anos, 1)}</td>
                        <td>{fila.etiqueta ?? '—'}</td>
                      </tr>
                    );
                  })}
                  <tr className={estilos.filaTuRitmo}>
                    <th scope="row">Tu ritmo</th>
                    <td>{proyeccion.proyecciones.tuRitmo?.carga ?? '—'}</td>
                    <td>{proyeccion.proyecciones.tuRitmo?.cuatrimestres ?? '—'}</td>
                    <td>
                      {proyeccion.proyecciones.tuRitmo
                        ? fmt(proyeccion.proyecciones.tuRitmo.anos, 1)
                        : '—'}
                    </td>
                    <td>{proyeccion.proyecciones.tuRitmo?.etiqueta ?? 'Sin historial'}</td>
                  </tr>
                </tbody>
              </table>
            </section>
          )}

          {/* ── Asistente de selección y Plan B ── */}
          {vista === 'asistente' && (
            <section aria-label="Asistente de selección">
              <h3 className={estilos.subtitulo}>Asistente de selección</h3>
              <div className={estilos.controles}>
                <label className={estilos.label} htmlFor="proy-carga">
                  Carga por cuatrimestre
                </label>
                <select
                  id="proy-carga"
                  className={estilos.input}
                  value={cargaMaxima}
                  onChange={(e) => setCargaMaxima(Number(e.target.value))}
                >
                  {Object.entries(CARGAS).map(([nombre, creditos]) => (
                    <option key={nombre} value={creditos}>
                      {ETIQUETAS_CARGA[nombre]} ({creditos} cr.)
                    </option>
                  ))}
                </select>
                <label className={estilos.label} htmlFor="proy-modo">
                  Prioridad
                </label>
                <select
                  id="proy-modo"
                  className={estilos.input}
                  value={modo}
                  onChange={(e) => setModo(e.target.value)}
                >
                  <option value="avance">Avanzar rápido</option>
                  <option value="seguridad">Cuidar el promedio</option>
                </select>
              </div>

              <div className={estilos.resumenPlan}>
                Plan A: {seleccion.planA.length} materias, {creditosPlanA} de {cargaMaxima}{' '}
                créditos. Plan B: {seleccion.planB.length} alternativas.
              </div>

              <div className={estilos.dosColumnas}>
                <section aria-label="Plan A recomendado">
                  <h4 className={estilos.subtituloChico}>Plan A</h4>
                  <ListaMaterias
                    items={seleccion.planA}
                    detalle={(materia, resto) =>
                      `${materia.creditos} cr. · prioridad ${Math.round(resto.puntaje)}`
                    }
                  />
                </section>
                <section aria-label="Plan B de matrícula">
                  <h4 className={estilos.subtituloChico}>Plan B</h4>
                  <p className={estilos.ayuda}>Alternativas si el Plan A no tiene cupo.</p>
                  <ListaMaterias
                    items={seleccion.planB}
                    detalle={(materia, resto) =>
                      `${materia.creditos} cr. · prioridad ${Math.round(resto.puntaje)}`
                    }
                  />
                </section>
              </div>
            </section>
          )}

          {sinCalificadas && (
            <p className={estilos.aviso}>
              Marca tus materias para que la proyección use tu avance real.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

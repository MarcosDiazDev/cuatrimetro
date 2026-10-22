import { useState } from 'react';
import { GPA_BECA, guardianBeca } from '../../domain/beca.js';
import { UMBRAL_NOTIFY } from '../../domain/promedios.js';
import { NOTA_POR_LETRA, simularLetra } from '../../domain/simulador.js';
import estilos from './PanelPromedios.module.css';

/** Formatea un número a n decimales, o muestra '—' si es null. */
function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

/** Chip de un cuatrimestre cursado con promedio, GPA y badge de notify. */
function FilaCuatrimestre({ cuatrimestre, promedio, gpa, abierto, notify }) {
  return (
    <div className={`${estilos.filaCuat} ${notify ? estilos.filaCuatNotify : ''}`}>
      <span className={estilos.labelCuat}>{cuatrimestre}</span>
      <span className={estilos.valoresCuat}>
        <span className={estilos.valorCuat} title="Promedio base 100">
          {fmt(promedio, 1)}
        </span>
        <span className={estilos.sepCuat}>/</span>
        <span className={estilos.valorCuat} title="GPA">
          {fmt(gpa)}
        </span>
        {abierto && (
          <span className={estilos.badgeAbierto} aria-label="Cuatrimestre en curso">
            en curso
          </span>
        )}
        {notify && (
          <span className={estilos.badgeNotify} aria-label="Notify">
            notify
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * Panel de promedios, guardián de la beca y simulador «¿y si?».
 * @param {{
 *   resumenPromedios: {
 *     porCuatrimestre: Array<{ cuatrimestre: string, promedio: number|null, gpa: number|null, abierto: boolean, notify: boolean }>,
 *     acumulado: { creditos: number, puntos: number, sumaNotas: number, promedio: number|null, gpa: number|null },
 *     notificaciones: { cantidad: number, maximo: number, perdida: boolean }
 *   },
 *   umbralGpaBeca: number,
 *   umbralNotify: number,
 * }} props
 */
export function PanelPromedios({
  resumenPromedios,
  umbralGpaBeca = GPA_BECA,
  umbralNotify = UMBRAL_NOTIFY,
}) {
  const { porCuatrimestre, acumulado, notificaciones } = resumenPromedios;
  const [abierto, setAbierto] = useState(false);

  // Guardián de la beca
  const guardian = guardianBeca(acumulado, { umbral: umbralGpaBeca });

  // Simulador «¿y si?»: lista de hipótesis { creditos, letra }
  const [hipotesis, setHipotesis] = useState([]);
  const [creditosSim, setCreditosSim] = useState('3');
  const [letraSim, setLetraSim] = useState('A');

  const agregarHipotesis = () => {
    const creditos = parseInt(creditosSim, 10);
    if (!creditos || creditos < 1) return;
    setHipotesis((prev) => [...prev, { creditos, letra: letraSim }]);
  };

  const quitarHipotesis = (indice) => {
    setHipotesis((prev) => prev.filter((_, i) => i !== indice));
  };

  const resetSim = () => setHipotesis([]);

  // Calcular resultado del simulador
  let simAcumulado = acumulado;
  for (const h of hipotesis) {
    simAcumulado = simularLetra(simAcumulado, h.creditos, h.letra);
  }
  const simGuardian = guardianBeca(simAcumulado, { umbral: umbralGpaBeca });

  const sinDatos = acumulado.creditos === 0;

  return (
    <section className={estilos.panel} aria-label="Promedios y guardián de la beca">
      {/* ── Cabecera ── */}
      <button
        type="button"
        className={estilos.cabecera}
        aria-expanded={abierto}
        aria-controls="panel-promedios-cuerpo"
        onClick={() => setAbierto((v) => !v)}
        id="panel-promedios-toggle"
      >
        <span className={estilos.tituloPanel}>Promedios y beca</span>

        {/* Resumen rápido siempre visible */}
        <div className={estilos.resumenRapido}>
          {sinDatos ? (
            <span className={estilos.sinDatos}>Sin materias calificadas aún</span>
          ) : (
            <>
              <span className={estilos.metricaRapida}>
                <span className={estilos.valorRapido}>{fmt(acumulado.promedio, 1)}</span>
                <span className={estilos.labelRapido}>prom.</span>
              </span>
              <span className={estilos.separadorRapido} />
              <span className={estilos.metricaRapida}>
                <span className={estilos.valorRapido}>{fmt(acumulado.gpa)}</span>
                <span className={estilos.labelRapido}>GPA</span>
              </span>
              <span className={estilos.separadorRapido} />
              <span
                className={`${estilos.metricaRapida} ${
                  notificaciones.perdida
                    ? estilos.notifyPerdida
                    : notificaciones.cantidad > 0
                      ? estilos.notifyActivo
                      : ''
                }`}
              >
                <span className={estilos.valorRapido}>
                  {notificaciones.cantidad}/{notificaciones.maximo}
                </span>
                <span className={estilos.labelRapido}>notify</span>
              </span>
              <span className={estilos.separadorRapido} />
              <span
                className={`${estilos.metricaRapida} ${
                  guardian.alcanza ? estilos.becaOk : estilos.becaRiesgo
                }`}
              >
                <span className={estilos.valorRapido}>
                  {guardian.margen !== null
                    ? `${guardian.margen >= 0 ? '+' : ''}${fmt(guardian.margen)}`
                    : '—'}
                </span>
                <span className={estilos.labelRapido}>margen beca</span>
              </span>
            </>
          )}
        </div>

        <span className={estilos.chevron} aria-hidden="true">
          {abierto ? '▲' : '▼'}
        </span>
      </button>

      {/* ── Cuerpo expandible ── */}
      {abierto && (
        <div id="panel-promedios-cuerpo" className={estilos.cuerpo}>
          {sinDatos ? (
            <p className={estilos.msgSinDatos}>
              Marca tus primeras materias con nota para ver tus promedios.
            </p>
          ) : (
            <div className={estilos.columnas}>
              {/* ── Columna izquierda: por cuatrimestre y notify ── */}
              <div className={estilos.columna}>
                <h3 className={estilos.tituloColumna}>Por cuatrimestre</h3>
                <div className={estilos.encabezadoTabla}>
                  <span>Cuatrimestre</span>
                  <span>Prom. / GPA</span>
                </div>
                {porCuatrimestre.map((row) => (
                  <FilaCuatrimestre key={row.cuatrimestre} {...row} />
                ))}

                {/* Acumulado */}
                <div className={estilos.filaAcumulado}>
                  <span className={estilos.labelCuat}>Acumulado</span>
                  <span className={estilos.valoresCuat}>
                    <span className={estilos.valorAcum}>{fmt(acumulado.promedio, 1)}</span>
                    <span className={estilos.sepCuat}>/</span>
                    <span className={estilos.valorAcum}>{fmt(acumulado.gpa)}</span>
                  </span>
                </div>
                <p className={estilos.notaEnVivo}>Incluye lo evaluado de las materias en curso.</p>

                {/* Notify */}
                <div
                  className={`${estilos.bloqueNotify} ${notificaciones.perdida ? estilos.notifyPerdida : ''}`}
                >
                  <div className={estilos.puntoNotify}>
                    {Array.from({ length: notificaciones.maximo }).map((_, i) => (
                      <span
                        key={i}
                        className={`${estilos.dotNotify} ${i < notificaciones.cantidad ? estilos.dotActivo : ''}`}
                        aria-hidden="true"
                      />
                    ))}
                    <span className={estilos.textoNotify}>
                      {notificaciones.perdida
                        ? '⚠ Beca en riesgo por notify'
                        : `${notificaciones.cantidad} de ${notificaciones.maximo} notify`}
                    </span>
                  </div>
                  <p className={estilos.descNotify}>
                    Cuatrimestre cerrado con promedio {'<'} {umbralNotify} genera notify. Con{' '}
                    {notificaciones.maximo} se pierde la beca.
                  </p>
                </div>
              </div>

              {/* ── Columna derecha: guardián + simulador ── */}
              <div className={estilos.columna}>
                {/* Guardián */}
                <h3 className={estilos.tituloColumna}>Guardián de la beca</h3>
                <div className={estilos.guardianGrid}>
                  <div className={estilos.guardianMetrica}>
                    <span className={estilos.guardianValor}>{fmt(acumulado.gpa)}</span>
                    <span className={estilos.guardianLabel}>GPA actual</span>
                  </div>
                  <div className={estilos.guardianMetrica}>
                    <span className={estilos.guardianValor}>{fmt(umbralGpaBeca)}</span>
                    <span className={estilos.guardianLabel}>Mínimo beca</span>
                  </div>
                  <div
                    className={`${estilos.guardianMetrica} ${guardian.alcanza ? estilos.valorPositivo : estilos.valorNegativo}`}
                  >
                    <span className={estilos.guardianValor}>
                      {guardian.margen !== null
                        ? `${guardian.margen >= 0 ? '+' : ''}${fmt(guardian.margen)}`
                        : '—'}
                    </span>
                    <span className={estilos.guardianLabel}>Margen</span>
                  </div>
                  {!guardian.alcanza && guardian.creditosEnA !== null && (
                    <div className={`${estilos.guardianMetrica} ${estilos.valorNegativo}`}>
                      <span className={estilos.guardianValor}>{fmt(guardian.creditosEnA, 1)}</span>
                      <span className={estilos.guardianLabel}>Créditos en A para volver</span>
                    </div>
                  )}
                  {guardian.alcanza && (
                    <div className={`${estilos.guardianMetrica} ${estilos.valorPositivo}`}>
                      <span className={estilos.guardianValor}>✓</span>
                      <span className={estilos.guardianLabel}>Beca protegida</span>
                    </div>
                  )}
                </div>

                {/* Simulador ¿y si? */}
                <h3 className={`${estilos.tituloColumna} ${estilos.tituloSim}`}>
                  Simulador «¿y si?»
                </h3>
                <div className={estilos.formSim}>
                  <label className={estilos.labelSim} htmlFor="sim-creditos">
                    Créditos
                  </label>
                  <input
                    id="sim-creditos"
                    type="number"
                    min="1"
                    max="20"
                    className={estilos.inputSim}
                    value={creditosSim}
                    onChange={(e) => setCreditosSim(e.target.value)}
                    aria-label="Créditos de la materia hipotética"
                  />
                  <label className={estilos.labelSim} htmlFor="sim-letra">
                    Nota
                  </label>
                  <select
                    id="sim-letra"
                    className={estilos.selectSim}
                    value={letraSim}
                    onChange={(e) => setLetraSim(e.target.value)}
                    aria-label="Letra de la materia hipotética"
                  >
                    {Object.entries(NOTA_POR_LETRA).map(([letra, nota]) => (
                      <option key={letra} value={letra}>
                        {letra} ({nota})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={estilos.btnAgregar}
                    onClick={agregarHipotesis}
                    id="sim-agregar"
                  >
                    + Añadir
                  </button>
                </div>

                {/* Lista de hipótesis */}
                {hipotesis.length > 0 && (
                  <ul className={estilos.listaHipotesis}>
                    {hipotesis.map((h, i) => (
                      <li key={i} className={estilos.itemHipotesis}>
                        <span>
                          {h.creditos} crédito{h.creditos !== 1 ? 's' : ''} en {h.letra}
                        </span>
                        <button
                          type="button"
                          className={estilos.btnQuitarHip}
                          onClick={() => quitarHipotesis(i)}
                          aria-label={`Quitar hipótesis ${i + 1}`}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Resultado del simulador */}
                {hipotesis.length > 0 && (
                  <div className={estilos.resultadoSim}>
                    <div className={estilos.simFila}>
                      <span className={estilos.simLabel}>GPA proyectado</span>
                      <span
                        className={`${estilos.simValor} ${simGuardian.alcanza ? estilos.valorPositivo : estilos.valorNegativo}`}
                      >
                        {fmt(simAcumulado.gpa)}
                      </span>
                    </div>
                    <div className={estilos.simFila}>
                      <span className={estilos.simLabel}>Promedio proyectado</span>
                      <span className={estilos.simValor}>{fmt(simAcumulado.promedio, 1)}</span>
                    </div>
                    <div className={estilos.simFila}>
                      <span className={estilos.simLabel}>Margen beca proyectado</span>
                      <span
                        className={`${estilos.simValor} ${simGuardian.alcanza ? estilos.valorPositivo : estilos.valorNegativo}`}
                      >
                        {simGuardian.margen !== null
                          ? `${simGuardian.margen >= 0 ? '+' : ''}${fmt(simGuardian.margen)}`
                          : '—'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={estilos.btnReset}
                      onClick={resetSim}
                      id="sim-reset"
                    >
                      Limpiar
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

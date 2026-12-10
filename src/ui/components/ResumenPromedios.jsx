import { useState } from 'react';
import { GPA_BECA, guardianBeca } from '../../domain/beca.js';
import { etiquetaCuatrimestre } from '../../domain/cursada.js';
import { UMBRAL_NOTIFY } from '../../domain/promedios.js';
import { NOTA_POR_LETRA, simularLetra } from '../../domain/simulador.js';
import estilos from './ResumenPromedios.module.css';

/** Formatea un número a n decimales, o muestra '—' si es null. */
function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

/** Chip de un cuatrimestre cursado con promedio, GPA y avisos. */
function FilaCuatrimestre({ cuatrimestre, promedio, gpa, abierto, notify, enRiesgo }) {
  const etiqueta = etiquetaCuatrimestre(cuatrimestre) || cuatrimestre;
  return (
    <div className={`${estilos.filaCuat} ${notify ? estilos.filaCuatNotify : ''}`}>
      <span className={estilos.labelCuat} title={cuatrimestre}>
        {etiqueta}
      </span>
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
        {enRiesgo && (
          <span className={estilos.badgeRiesgo} aria-label="Cuatrimestre en riesgo">
            en riesgo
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
 * Contenido de la página de promedios: resumen, detalle por cuatrimestre,
 * guardián de la beca y simulador «¿y si?».
 * @param {{
 *   resumenPromedios: {
 *     porCuatrimestre: Array<{ cuatrimestre: string, promedio: number|null, gpa: number|null, abierto: boolean, notify: boolean }>,
 *     acumulado: { creditos: number, puntos: number, sumaNotas: number, promedio: number|null, gpa: number|null },
 *     acumuladoFinal: { creditos: number, puntos: number, sumaNotas: number, promedio: number|null, gpa: number|null },
 *     creditosRestantes: number,
 *     notificaciones: { cantidad: number, maximo: number, perdida: boolean }
 *   },
 *   umbralGpaBeca: number,
 *   umbralNotify: number,
 * }} props
 */
export function ResumenPromedios({
  resumenPromedios,
  umbralGpaBeca = GPA_BECA,
  umbralNotify = UMBRAL_NOTIFY,
}) {
  const {
    porCuatrimestre,
    acumulado,
    acumuladoFinal = acumulado,
    creditosRestantes = null,
    notificaciones,
  } = resumenPromedios;

  const tieneFinal = acumuladoFinal.creditos > 0;
  const principal = tieneFinal ? acumuladoFinal : acumulado;
  const mostrarVivo = tieneFinal && acumulado.creditos > acumuladoFinal.creditos;

  // El guardián usa las notas finales como lectura principal. La lectura en
  // vivo queda como contexto para el cuatrimestre abierto.
  const guardian = guardianBeca(principal, { umbral: umbralGpaBeca });
  const guardianVivo = guardianBeca(acumulado, { umbral: umbralGpaBeca });
  const cuatrimestres = porCuatrimestre.map((fila) => ({
    ...fila,
    enRiesgo: fila.abierto && fila.promedio !== null && fila.promedio < umbralNotify,
  }));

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

  // Simular sobre la misma base que usa el guardián.
  let simAcumulado = principal;
  for (const h of hipotesis) {
    simAcumulado = simularLetra(simAcumulado, h.creditos, h.letra);
  }
  const simGuardian = guardianBeca(simAcumulado, { umbral: umbralGpaBeca });

  const sinDatos = acumulado.creditos === 0;
  const creditosEnA = guardian.creditosEnA === null ? null : Math.ceil(guardian.creditosEnA);
  const creditosEnAVivo =
    guardianVivo.creditosEnA === null ? null : Math.ceil(guardianVivo.creditosEnA);
  const etiquetaGpa = tieneFinal ? 'GPA con notas finales' : 'GPA en vivo';

  return (
    <section className={estilos.panel} aria-label="Promedios y guardián de la beca">
      <div className={estilos.resumen}>
        {sinDatos ? (
          <span className={estilos.sinDatos}>Sin materias calificadas aún</span>
        ) : (
          <>
            <span className={estilos.metricaRapida}>
              <span className={estilos.valorRapido}>{fmt(principal.promedio, 1)}</span>
              <span className={estilos.labelRapido}>prom.</span>
            </span>
            <span className={estilos.separadorRapido} />
            <span className={estilos.metricaRapida}>
              <span className={estilos.valorRapido}>{fmt(principal.gpa)}</span>
              <span className={estilos.labelRapido}>{tieneFinal ? 'GPA final' : 'GPA vivo'}</span>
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

      <div className={estilos.cuerpo}>
        {sinDatos ? (
          <p className={estilos.msgSinDatos}>
            Marca tus primeras materias con nota para ver tus promedios.
          </p>
        ) : (
          <div className={estilos.columnas}>
            {/* ── Columna izquierda: por cuatrimestre y notify ── */}
            <div className={estilos.columna}>
              <h2 className={estilos.tituloColumna}>Por cuatrimestre</h2>
              <div className={estilos.encabezadoTabla}>
                <span>Cuatrimestre</span>
                <span>Prom. / GPA</span>
              </div>
              {cuatrimestres.map((row) => (
                <FilaCuatrimestre key={row.cuatrimestre} {...row} />
              ))}

              {/* Acumulado final */}
              <div className={estilos.filaAcumulado}>
                <span className={estilos.labelCuat}>
                  Acumulado
                  <span className={estilos.etiquetaChica}>{tieneFinal ? 'final' : 'en vivo'}</span>
                </span>
                <span className={estilos.valoresCuat}>
                  <span className={estilos.valorAcum}>{fmt(principal.promedio, 1)}</span>
                  <span className={estilos.sepCuat}>/</span>
                  <span className={estilos.valorAcum}>{fmt(principal.gpa)}</span>
                </span>
              </div>
              {mostrarVivo && (
                <div className={`${estilos.filaAcumulado} ${estilos.filaAcumuladoVivo}`}>
                  <span className={estilos.labelCuat}>En vivo</span>
                  <span className={estilos.valoresCuat}>
                    <span className={estilos.valorCuat}>{fmt(acumulado.promedio, 1)}</span>
                    <span className={estilos.sepCuat}>/</span>
                    <span className={estilos.valorCuat}>{fmt(acumulado.gpa)}</span>
                  </span>
                </div>
              )}
              <p className={estilos.notaEnVivo}>
                {tieneFinal
                  ? 'El acumulado final solo incluye materias cerradas.'
                  : 'Incluye lo evaluado de las materias en curso.'}
                {mostrarVivo && ' La lectura en vivo añade las materias en curso.'}
              </p>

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
              <div className={estilos.cabeceraGuardian}>
                <h2 className={estilos.tituloColumna}>Guardián de la beca</h2>
                {guardian.alcanza ? (
                  <span className={estilos.badgeOk}>Protegida</span>
                ) : (
                  <span className={estilos.badgeRiesgo}>Beca en riesgo</span>
                )}
              </div>
              <div className={estilos.guardianGrid}>
                <div className={estilos.guardianMetrica}>
                  <span className={estilos.guardianValor}>{fmt(principal.gpa)}</span>
                  <span className={estilos.guardianLabel}>{etiquetaGpa}</span>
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
                {!guardian.alcanza && creditosEnA !== null && (
                  <div className={`${estilos.guardianMetrica} ${estilos.valorNegativo}`}>
                    <span className={estilos.guardianValor}>
                      {creditosEnA}
                      {creditosRestantes !== null && (
                        <small className={estilos.guardianValorChico}>
                          {' '}
                          de {creditosRestantes}
                        </small>
                      )}
                    </span>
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
              {mostrarVivo && (
                <p
                  className={`${estilos.notaVivo} ${!guardianVivo.alcanza ? estilos.notaVivoRiesgo : ''}`}
                >
                  En vivo: GPA {fmt(acumulado.gpa)}, margen{' '}
                  {guardianVivo.margen !== null
                    ? `${guardianVivo.margen >= 0 ? '+' : ''}${fmt(guardianVivo.margen)}`
                    : '—'}
                  {!guardianVivo.alcanza && creditosEnAVivo !== null
                    ? ` · ${creditosEnAVivo} créditos en A para volver`
                    : ''}
                  . Las materias en curso todavía pueden mover esta lectura.
                </p>
              )}

              {/* Simulador ¿y si? */}
              <h2 className={`${estilos.tituloColumna} ${estilos.tituloSim}`}>
                Simulador «¿y si?»
              </h2>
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
    </section>
  );
}

import { useMemo, useState } from 'react';
import pensum from '../../data/pensum.json';
import { etiquetaCuatrimestre } from '../../domain/cursada.js';
import { resumenMotivacion } from '../../domain/historial.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { GraficaEvolucion } from '../components/GraficaEvolucion.jsx';
import { Pagina } from '../components/Pagina.jsx';
import { Enlace } from '../router/Enlace.jsx';
import estilos from './Historial.module.css';

function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

function etiquetaPeriodo(valor) {
  return etiquetaCuatrimestre(valor) || valor;
}

function avance(actual, meta) {
  if (!meta || meta <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((actual / meta) * 100)));
}

function BarraAvance({ actual, meta, etiqueta }) {
  const porcentaje = avance(actual, meta);
  return (
    <div className={estilos.avance}>
      <div
        className={estilos.avancePista}
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={meta}
        aria-valuenow={Math.min(actual, meta)}
      >
        <span className={estilos.avanceRelleno} style={{ width: `${porcentaje}%` }} />
      </div>
      <span className={estilos.avanceTexto}>
        {Math.min(actual, meta)} / {meta}
      </span>
    </div>
  );
}

export function Historial() {
  const { datos } = useExpediente();
  const umbralNotify = datos.configuracion.umbrales?.notify;
  const resumen = useMemo(
    () => resumenMotivacion(datos.materiasCursadas, pensum.materias, { umbralNotify }),
    [datos.materiasCursadas, umbralNotify],
  );
  const [metrica, setMetrica] = useState('promedio');
  const { historial, hitos, racha, logros, acumulado, creditos, notificaciones } = resumen;
  const sinDatos = historial.length === 0;

  return (
    <Pagina
      titulo="Historial y logros"
      descripcion="Mira cómo evoluciona tu promedio, cuánto llevas de la carrera y qué logros has desbloqueado."
      acciones={
        <Enlace href="/promedios" className={estilos.enlace}>
          Ver promedios
        </Enlace>
      }
    >
      <section className={estilos.resumen} aria-label="Resumen del historial">
        <article>
          <span className={estilos.resumenValor}>{fmt(acumulado.promedio, 1)}</span>
          <span className={estilos.resumenEtiqueta}>promedio acumulado</span>
        </article>
        <article>
          <span className={estilos.resumenValor}>{fmt(acumulado.gpa)}</span>
          <span className={estilos.resumenEtiqueta}>GPA acumulado</span>
        </article>
        <article>
          <span className={estilos.resumenValor}>{racha.actual}</span>
          <span className={estilos.resumenEtiqueta}>racha actual</span>
        </article>
        <article>
          <span className={estilos.resumenValor}>
            {creditos.aprobados}
            <small>/{creditos.total}</small>
          </span>
          <span className={estilos.resumenEtiqueta}>créditos aprobados</span>
        </article>
      </section>

      {sinDatos ? (
        <section className={estilos.vacio}>
          <p>Aún no hay materias calificadas. Marca tus primeras notas para abrir el historial.</p>
          <Enlace href="/">Ir al pensum</Enlace>
        </section>
      ) : (
        <>
          <section className={estilos.tarjeta} aria-labelledby="historial-evolucion">
            <header className={estilos.cabecera}>
              <div>
                <h2 id="historial-evolucion">Evolución</h2>
                <p>
                  Compara cada cuatrimestre con tu acumulado. El periodo en curso se actualiza en
                  vivo.
                </p>
              </div>
              <div className={estilos.toggle} role="group" aria-label="Métrica de la gráfica">
                <button
                  type="button"
                  aria-pressed={metrica === 'promedio'}
                  onClick={() => setMetrica('promedio')}
                >
                  Promedio
                </button>
                <button
                  type="button"
                  aria-pressed={metrica === 'gpa'}
                  onClick={() => setMetrica('gpa')}
                >
                  GPA
                </button>
              </div>
            </header>
            <GraficaEvolucion historial={historial} metrica={metrica} />
          </section>

          <section className={estilos.tarjeta} aria-labelledby="historial-hitos">
            <header className={estilos.cabecera}>
              <div>
                <h2 id="historial-hitos">Hitos de carrera</h2>
                <p>Basados en créditos aprobados. Las materias en curso todavía no cuentan.</p>
              </div>
              <span className={estilos.nota}>
                {notificaciones.cantidad}/{notificaciones.maximo} notify
              </span>
            </header>
            <div className={estilos.hitos}>
              {hitos.map((hito) => (
                <article
                  className={`${estilos.hito} ${hito.alcanzado ? estilos.hitoLogrado : ''}`}
                  data-alcanzado={hito.alcanzado}
                  key={hito.porcentaje}
                >
                  <span className={estilos.hitoPorcentaje}>{hito.porcentaje}%</span>
                  <strong>{hito.creditosMeta} créditos</strong>
                  <span className={estilos.hitoEstado}>
                    {hito.alcanzado
                      ? hito.alcanzadoEn
                        ? `Alcanzado en ${etiquetaPeriodo(hito.alcanzadoEn)}`
                        : 'Alcanzado'
                      : `Faltan ${hito.faltan}`}
                  </span>
                </article>
              ))}
            </div>
          </section>

          <div className={estilos.columnas}>
            <section className={estilos.tarjeta} aria-labelledby="historial-racha">
              <header className={estilos.cabecera}>
                <div>
                  <h2 id="historial-racha">Racha</h2>
                  <p>Cuatrimestres cerrados con promedio de {racha.umbral} o más.</p>
                </div>
              </header>
              <div className={estilos.racha}>
                <div>
                  <span className={estilos.rachaValor}>{racha.actual}</span>
                  <span className={estilos.rachaEtiqueta}>actual</span>
                </div>
                <div>
                  <span className={estilos.rachaValor}>{racha.maxima}</span>
                  <span className={estilos.rachaEtiqueta}>máxima</span>
                </div>
              </div>
              <p className={estilos.rachaAyuda}>
                El cuatrimestre en curso no rompe ni suma la racha hasta que cierra.
              </p>
            </section>

            <section className={estilos.tarjeta} aria-labelledby="historial-logros">
              <header className={estilos.cabecera}>
                <div>
                  <h2 id="historial-logros">Logros</h2>
                  <p>Se desbloquean con tu historial y se recalculan si cambias tus notas.</p>
                </div>
              </header>
              <div className={estilos.logros}>
                {logros.map((logro) => (
                  <article
                    className={`${estilos.logro} ${logro.conseguido ? estilos.logroLogrado : ''}`}
                    data-conseguido={logro.conseguido}
                    key={logro.id}
                  >
                    <span className={estilos.logroMarca}>{logro.marca}</span>
                    <div className={estilos.logroTexto}>
                      <h3>{logro.titulo}</h3>
                      <p>{logro.descripcion}</p>
                      <span className={estilos.logroEstado}>
                        {logro.conseguido ? 'Conseguido' : 'Pendiente'}
                      </span>
                      {logro.progreso && (
                        <BarraAvance
                          actual={logro.progreso.actual}
                          meta={logro.progreso.meta}
                          etiqueta={logro.titulo}
                        />
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <section className={estilos.tarjeta} aria-labelledby="historial-tabla">
            <header className={estilos.cabecera}>
              <div>
                <h2 id="historial-tabla">Historial por cuatrimestre</h2>
                <p>Créditos calificados, promedio, GPA y acumulados de cada periodo.</p>
              </div>
            </header>
            <div className={estilos.tablaScroll}>
              <table className={estilos.tabla}>
                <thead>
                  <tr>
                    <th scope="col">Cuatrimestre</th>
                    <th scope="col">Créditos</th>
                    <th scope="col">Promedio</th>
                    <th scope="col">GPA</th>
                    <th scope="col">Acumulado</th>
                    <th scope="col">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {historial.map((fila) => {
                    const enRiesgo =
                      fila.abierto && fila.promedio !== null && fila.promedio < umbralNotify;
                    return (
                      <tr key={fila.cuatrimestre}>
                        <th scope="row" title={fila.cuatrimestre}>
                          {etiquetaPeriodo(fila.cuatrimestre)}
                        </th>
                        <td>{fila.creditos}</td>
                        <td>{fmt(fila.promedio, 1)}</td>
                        <td>{fmt(fila.gpa)}</td>
                        <td>
                          {fmt(fila.promedioAcumulado, 1)} / {fmt(fila.gpaAcumulado)}
                        </td>
                        <td>
                          {enRiesgo ? (
                            <span className={estilos.estadoRiesgo}>En riesgo</span>
                          ) : fila.abierto ? (
                            <span className={estilos.estadoAbierto}>En curso</span>
                          ) : fila.notify ? (
                            <span className={estilos.estadoNotify}>Notify</span>
                          ) : (
                            <span className={estilos.estadoCerrado}>Cerrado</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </Pagina>
  );
}

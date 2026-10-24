import { Enlace } from '../router/Enlace.jsx';
import estilos from './Encabezado.module.css';

/** Formatea un número a n decimales, o '—' si es null. */
function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

/**
 * Barra superior del pensum: carrera y los números clave del avance. Cada
 * número lleva a la página donde se puede trabajar con él.
 * @param {{
 *   carrera: string,
 *   resumen: { aprobados: number, enCurso: number, total: number, porcentaje: number },
 *   gpa: number | null,
 *   promedio: number | null,
 *   notify: { cantidad: number, maximo: number, perdida: boolean },
 * }} props
 */
export function Encabezado({
  carrera,
  resumen,
  gpa = null,
  promedio = null,
  notify = { cantidad: 0, maximo: 3, perdida: false },
}) {
  const claseNotify = notify.perdida
    ? estilos.notifyPerdida
    : notify.cantidad > 0
      ? estilos.notifyAviso
      : '';

  return (
    <header className={estilos.encabezado}>
      <div className={estilos.marca}>
        <h1 className={estilos.titulo}>Pensum</h1>
        <p className={estilos.carrera}>{carrera}</p>
      </div>

      <div className={estilos.numeros}>
        <Enlace
          href="/proyeccion"
          className={estilos.numero}
          aria-label={`Ver proyección: ${resumen.aprobados} de ${resumen.total} créditos aprobados`}
        >
          <span className={estilos.valor}>
            {resumen.aprobados}
            <span className={estilos.total}> / {resumen.total}</span>
          </span>
          <span className={estilos.etiqueta}>Créditos aprobados</span>
        </Enlace>
        <Enlace
          href="/proyeccion"
          className={estilos.numero}
          aria-label={`Ver proyección: ${resumen.porcentaje}% de avance`}
        >
          <span className={estilos.valor}>{resumen.porcentaje}%</span>
          <span className={estilos.etiqueta}>Avance</span>
        </Enlace>
        {promedio !== null && <div className={estilos.separador} aria-hidden="true" />}
        {promedio !== null && (
          <Enlace
            href="/promedios"
            className={estilos.numero}
            aria-label={`Ver promedios: promedio ${fmt(promedio, 1)}`}
          >
            <span className={`${estilos.valor} ${estilos.valorDestacado}`}>{fmt(promedio, 1)}</span>
            <span className={estilos.etiqueta}>Promedio</span>
          </Enlace>
        )}
        {gpa !== null && (
          <Enlace
            href="/promedios"
            className={estilos.numero}
            aria-label={`Ver promedios: GPA ${fmt(gpa)}`}
          >
            <span className={`${estilos.valor} ${estilos.valorDestacado}`}>{fmt(gpa)}</span>
            <span className={estilos.etiqueta}>GPA</span>
          </Enlace>
        )}
        <Enlace
          href="/promedios"
          className={`${estilos.numero} ${claseNotify}`}
          aria-label={`Ver promedios: ${notify.cantidad} de ${notify.maximo} notify${notify.perdida ? ', beca en riesgo' : ''}`}
        >
          <span className={estilos.valor}>
            {notify.cantidad}/{notify.maximo}
          </span>
          <span className={estilos.etiqueta}>Notify</span>
        </Enlace>
      </div>
    </header>
  );
}

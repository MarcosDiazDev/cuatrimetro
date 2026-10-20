import estilos from './Encabezado.module.css';

/** Formatea un número a n decimales, o '—' si es null. */
function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

/**
 * Barra superior del tablero: título, carrera y los números grandes del avance.
 * @param {{
 *   carrera: string,
 *   resumen: { aprobados: number, enCurso: number, total: number, porcentaje: number },
 *   gpa: number | null,
 *   promedio: number | null,
 * }} props
 */
export function Encabezado({ carrera, resumen, gpa = null, promedio = null }) {
  return (
    <header className={estilos.encabezado}>
      <div className={estilos.marca}>
        <h1 className={estilos.titulo}>Cuatrímetro</h1>
        <p className={estilos.carrera}>{carrera}</p>
      </div>

      <div className={estilos.numeros}>
        <div className={estilos.numero}>
          <span className={estilos.valor}>
            {resumen.aprobados}
            <span className={estilos.total}> / {resumen.total}</span>
          </span>
          <span className={estilos.etiqueta}>Créditos aprobados</span>
        </div>
        <div className={estilos.numero}>
          <span className={estilos.valor}>{resumen.enCurso}</span>
          <span className={estilos.etiqueta}>En curso</span>
        </div>
        <div className={estilos.numero}>
          <span className={estilos.valor}>{resumen.porcentaje}%</span>
          <span className={estilos.etiqueta}>Avance</span>
        </div>
        {promedio !== null && (
          <div className={estilos.separador} aria-hidden="true" />
        )}
        {promedio !== null && (
          <div className={estilos.numero}>
            <span className={`${estilos.valor} ${estilos.valorDestacado}`}>
              {fmt(promedio, 1)}
            </span>
            <span className={estilos.etiqueta}>Promedio</span>
          </div>
        )}
        {gpa !== null && (
          <div className={estilos.numero}>
            <span className={`${estilos.valor} ${estilos.valorDestacado}`}>
              {fmt(gpa)}
            </span>
            <span className={estilos.etiqueta}>GPA</span>
          </div>
        )}
      </div>
    </header>
  );
}

import estilos from './GraficaEvolucion.module.css';

const ANCHO = 720;
const ALTO = 280;
const MARGEN = { arriba: 18, derecha: 20, abajo: 42, izquierda: 46 };

function fmt(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—';
  return valor.toFixed(decimales);
}

function etiqueta(valor, esGpa) {
  return esGpa ? fmt(valor, 2) : fmt(valor, 1);
}

export function GraficaEvolucion({ historial = [], metrica = 'promedio' }) {
  const esGpa = metrica === 'gpa';
  const clave = esGpa ? 'gpa' : 'promedio';
  const claveAcumulada = esGpa ? 'gpaAcumulado' : 'promedioAcumulado';
  const valores = historial
    .flatMap((fila) => [fila[clave], fila[claveAcumulada]])
    .filter((valor) => typeof valor === 'number' && Number.isFinite(valor));

  if (historial.length === 0 || valores.length === 0) {
    return <p className={estilos.vacio}>Aún no hay cuatrimestres para graficar.</p>;
  }

  const menor = Math.min(...valores);
  const mayor = Math.max(...valores);
  const minimo = esGpa ? 0 : Math.max(0, Math.floor((menor - 5) / 10) * 10);
  const maximo = esGpa ? 4 : Math.min(100, Math.max(minimo + 10, Math.ceil((mayor + 5) / 10) * 10));
  const anchoUtil = ANCHO - MARGEN.izquierda - MARGEN.derecha;
  const altoUtil = ALTO - MARGEN.arriba - MARGEN.abajo;
  const paso = historial.length > 1 ? anchoUtil / (historial.length - 1) : 0;

  const x = (indice) =>
    historial.length > 1 ? MARGEN.izquierda + indice * paso : MARGEN.izquierda + anchoUtil / 2;
  const y = (valor) => MARGEN.arriba + (1 - (valor - minimo) / (maximo - minimo)) * altoUtil;

  const camino = (claveSerie) =>
    historial
      .map((fila, indice) => {
        const valor = fila[claveSerie];
        if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
        return `${indice === 0 ? 'M' : 'L'} ${x(indice).toFixed(2)} ${y(valor).toFixed(2)}`;
      })
      .filter(Boolean)
      .join(' ');

  const ticks = Array.from({ length: 5 }, (_, indice) => {
    const valor = minimo + ((maximo - minimo) * indice) / 4;
    return { valor, y: y(valor) };
  });

  return (
    <div className={estilos.contenedor}>
      <svg
        className={estilos.grafica}
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        role="img"
        aria-label={`Evolución del ${esGpa ? 'GPA' : 'promedio'} por cuatrimestre`}
        data-metrica={metrica}
      >
        {ticks.map((tick) => (
          <g key={tick.valor}>
            <line
              x1={MARGEN.izquierda}
              x2={ANCHO - MARGEN.derecha}
              y1={tick.y}
              y2={tick.y}
              className={estilos.lineaGuia}
            />
            <text
              x={MARGEN.izquierda - 9}
              y={tick.y + 3}
              textAnchor="end"
              className={estilos.etiqueta}
            >
              {esGpa ? fmt(tick.valor, 1) : fmt(tick.valor, 0)}
            </text>
          </g>
        ))}

        <line
          x1={MARGEN.izquierda}
          x2={MARGEN.izquierda}
          y1={MARGEN.arriba}
          y2={ALTO - MARGEN.abajo}
          className={estilos.eje}
        />
        <line
          x1={MARGEN.izquierda}
          x2={ANCHO - MARGEN.derecha}
          y1={ALTO - MARGEN.abajo}
          y2={ALTO - MARGEN.abajo}
          className={estilos.eje}
        />

        <path d={camino(claveAcumulada)} className={estilos.lineaAcumulada} />
        <path d={camino(clave)} className={estilos.linea} />

        {historial.map((fila, indice) => (
          <g key={fila.cuatrimestre}>
            <circle
              cx={x(indice)}
              cy={y(fila[claveAcumulada])}
              r={fila.abierto ? 3.5 : 4}
              className={`${estilos.puntoAcumulado} ${fila.abierto ? estilos.puntoAbierto : ''}`}
            >
              <title>{`${fila.cuatrimestre}: acumulado ${etiqueta(fila[claveAcumulada], esGpa)}`}</title>
            </circle>
            <circle
              cx={x(indice)}
              cy={y(fila[clave])}
              r={fila.abierto ? 3.5 : 4}
              className={`${estilos.punto} ${fila.abierto ? estilos.puntoAbierto : ''}`}
            >
              <title>{`${fila.cuatrimestre}: ${etiqueta(fila[clave], esGpa)}`}</title>
            </circle>
            <text
              x={x(indice)}
              y={ALTO - MARGEN.abajo + 19}
              textAnchor="middle"
              className={estilos.etiqueta}
            >
              {fila.cuatrimestre}
            </text>
          </g>
        ))}
      </svg>

      <div className={estilos.leyenda} aria-label="Leyenda de la gráfica">
        <span>
          <span
            className={`${estilos.muestra} ${estilos.muestraCuatrimestre}`}
            aria-hidden="true"
          />
          Cuatrimestre
        </span>
        <span>
          <span className={`${estilos.muestra} ${estilos.muestraAcumulado}`} aria-hidden="true" />
          Acumulado
        </span>
        {historial.some((fila) => fila.abierto) && (
          <span className={estilos.enCurso}>El periodo en curso se muestra hueco.</span>
        )}
      </div>
    </div>
  );
}

import estilos from './Encabezado.module.css';

/**
 * Barra superior del tablero: título, carrera y los números grandes del avance.
 * @param {{ carrera: string, resumen: { aprobados: number, enCurso: number, total: number, porcentaje: number } }} props
 */
export function Encabezado({ carrera, resumen }) {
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
      </div>
    </header>
  );
}

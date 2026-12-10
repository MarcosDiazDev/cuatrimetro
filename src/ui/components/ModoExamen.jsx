import { useId, useState } from 'react';
import { modoExamen } from '../../domain/examen.js';
import { diasHasta } from '../../domain/horario.js';
import estilos from './ModoExamen.module.css';

/** Quita los ceros sobrantes: 8.60 se muestra como 8.6 y 10.0 como 10. */
const redondear = (valor) => Number(valor.toFixed(1));

/** Texto de la cuenta regresiva, con la fecha en palabras. */
function textoCuenta(evento) {
  const dias = diasHasta(evento.fecha);
  const [anio, mes, dia] = evento.fecha.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia, 12).toLocaleDateString('es-DO', {
    day: 'numeric',
    month: 'short',
  });
  if (dias === null) return fecha;
  if (dias < 0) return `venció hace ${Math.abs(dias)} día${Math.abs(dias) === 1 ? '' : 's'}`;
  if (dias === 0) return 'es hoy';
  if (dias === 1) return 'es mañana';
  return `faltan ${dias} días`;
}

/** Frase con lo que hay que sacar en el examen para un objetivo. */
function textoDeResultado({ estado, porcentaje, puntosExamen, puntosEnExamen }) {
  if (estado === 'asegurado') return 'ya está asegurado';
  if (estado === 'imposible') return 'no alcanza';
  return `saca ${redondear(puntosEnExamen)} de ${redondear(puntosExamen)} (${Math.round(
    porcentaje * 100,
  )}% de lo que queda)`;
}

/**
 * Modo examen: escribes cuánto vale tu próximo examen y ves cuánto sacar en él
 * para llegar a cada objetivo, suponiendo el mismo ritmo en lo que queda.
 * @param {{
 *   resumen: { asegurados: number, restantes: number, objetivos: Record<string, { objetivo: number, necesario: number | null }> },
 *   proximoEvento?: { nombre: string, fecha: string, posibles: number } | null,
 * }} props
 */
export function ModoExamen({ resumen, proximoEvento = null }) {
  const id = useId();
  const [texto, setTexto] = useState(() =>
    proximoEvento ? String(proximoEvento.posibles) : '',
  );

  if (resumen.restantes <= 0) return null;

  const puntosExamen = texto === '' ? null : Number(texto);
  const resultados =
    puntosExamen === null
      ? []
      : Object.entries(resumen.objetivos).map(([clave, objetivo]) => ({
          clave,
          objetivo: objetivo.objetivo,
          ...modoExamen(resumen, puntosExamen, objetivo.objetivo),
        }));
  const invalido = resultados.length > 0 && resultados[0].estado === 'invalido';

  return (
    <section className={estilos.raiz} aria-labelledby={`${id}-titulo`}>
      <h4 id={`${id}-titulo`} className={estilos.titulo}>
        Modo examen
      </h4>
      <p className={estilos.explicacion}>
        Escribe cuánto vale tu próximo examen y verás cuánto sacar en él para llegar a cada
        objetivo, si mantienes el mismo ritmo en lo que queda.
      </p>
      {proximoEvento && (
        <p className={estilos.proximo}>
          <span className={estilos.proximoNombre}>{proximoEvento.nombre}</span> ·{' '}
          {textoCuenta(proximoEvento)} · {proximoEvento.posibles} puntos en juego
        </p>
      )}
      <div className={estilos.campo}>
        <label htmlFor={id} className={estilos.etiqueta}>
          Puntos del próximo examen
        </label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          aria-invalid={invalido}
        />
      </div>
      {invalido && (
        <p className={estilos.error} role="alert">
          El examen debe valer entre 0 y {resumen.restantes} puntos
        </p>
      )}
      {resultados.length > 0 && !invalido && (
        <ul className={estilos.resultados} aria-label="Lo que necesitas en el examen">
          {resultados.map((resultado) => (
            <li key={resultado.clave} className={estilos.resultado}>
              <span className={estilos.letra}>{resultado.clave.toUpperCase()}</span>
              <span className={estilos.meta}>{resultado.objetivo}</span>
              <span>{textoDeResultado(resultado)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

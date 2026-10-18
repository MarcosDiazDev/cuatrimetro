import { useEffect, useId, useRef, useState } from 'react';
import {
  ESTADOS_ELEGIBLES,
  ETIQUETAS_ESTADO,
  construirCursada,
  estadoLlevaNota,
  formularioInicial,
  listarCuatrimestres,
  validarCursada,
} from '../../domain/cursada.js';
import { escalaLetra } from '../../domain/escala.js';
import estilos from './PanelMateria.module.css';

/** Cuatrimestres que se pueden elegir al marcar una materia. */
const CUATRIMESTRES = listarCuatrimestres(2026, 2029);

const DIFICULTADES = [
  { valor: 1, etiqueta: '1 · Muy fácil' },
  { valor: 2, etiqueta: '2 · Fácil' },
  { valor: 3, etiqueta: '3 · Normal' },
  { valor: 4, etiqueta: '4 · Difícil' },
  { valor: 5, etiqueta: '5 · Muy difícil' },
];

/** Letra y puntos de una nota escrita en el formulario, o null si todavía no vale. */
function vistaPreviaDeNota(texto) {
  if (texto === '' || texto === null) return null;
  const nota = Number(texto);
  return nota >= 0 && nota <= 100 ? escalaLetra(nota) : null;
}

/** Un campo del formulario: su etiqueta, el control, una ayuda y, si falla, el error. */
function Campo({ id, etiqueta, ayuda, error, children }) {
  return (
    <div className={estilos.campo}>
      <label htmlFor={id} className={estilos.etiqueta}>
        {etiqueta}
      </label>
      {children}
      {ayuda && <span className={estilos.vista}>{ayuda}</span>}
      {error && (
        <span id={`${id}-error`} className={estilos.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

/**
 * Ventana para marcar una materia del pensum como aprobada, en curso,
 * reprobada o retirada, con su nota, su cuatrimestre y su dificultad.
 * @param {{
 *   materia: object,
 *   cursada: object | null,
 *   umbralAprobar: number,
 *   onGuardar: (cursada: object) => void,
 *   onQuitar: () => void,
 *   onCerrar: () => void,
 * }} props
 */
export function PanelMateria({ materia, cursada, umbralAprobar, onGuardar, onQuitar, onCerrar }) {
  const dialogo = useRef(null);
  const base = useId();
  const [formulario, setFormulario] = useState(() => formularioInicial(cursada));
  const [intentado, setIntentado] = useState(false);

  useEffect(() => {
    const elemento = dialogo.current;
    if (elemento && !elemento.open) elemento.showModal();
  }, []);

  const { valida, errores } = validarCursada(formulario, { umbralAprobar });
  const llevaNota = estadoLlevaNota(formulario.estado);
  const vistaPrevia = llevaNota ? vistaPreviaDeNota(formulario.notaFinal) : null;
  const mostrarError = (campo) => (intentado ? errores[campo] : undefined);

  const cambiar = (campo) => (evento) => {
    const { value } = evento.target;
    setFormulario((actual) => ({ ...actual, [campo]: value }));
  };

  const enviar = (evento) => {
    evento.preventDefault();
    setIntentado(true);
    if (valida) onGuardar(construirCursada(materia.codigo, formulario));
  };

  const quitar = () => {
    if (window.confirm('¿Quitar esta materia del expediente?')) onQuitar();
  };

  return (
    <dialog
      ref={dialogo}
      className={estilos.dialogo}
      aria-labelledby="panel-materia-titulo"
      onCancel={(evento) => {
        evento.preventDefault();
        onCerrar();
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      <form className={estilos.panel} onSubmit={enviar} noValidate>
        <header>
          <p className={estilos.codigo}>
            {materia.codigo} · {materia.creditos} cr. · Cuatrimestre {materia.cuatrimestre}
          </p>
          <h2 id="panel-materia-titulo" className={estilos.titulo}>
            {materia.nombre}
          </h2>
        </header>

        <Campo id={`${base}-estado`} etiqueta="Estado" error={mostrarError('estado')}>
          <select
            id={`${base}-estado`}
            value={formulario.estado}
            onChange={cambiar('estado')}
            aria-invalid={Boolean(mostrarError('estado'))}
            aria-describedby={mostrarError('estado') ? `${base}-estado-error` : undefined}
          >
            <option value="">Elige…</option>
            {ESTADOS_ELEGIBLES.map((estado) => (
              <option key={estado} value={estado}>
                {ETIQUETAS_ESTADO[estado]}
              </option>
            ))}
          </select>
        </Campo>

        {llevaNota && (
          <Campo
            id={`${base}-nota`}
            etiqueta="Nota final (0 a 100)"
            ayuda={
              vistaPrevia && `Letra ${vistaPrevia.letra} · ${vistaPrevia.puntos.toFixed(1)} puntos`
            }
            error={mostrarError('notaFinal')}
          >
            <input
              id={`${base}-nota`}
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="any"
              value={formulario.notaFinal}
              onChange={cambiar('notaFinal')}
              aria-invalid={Boolean(mostrarError('notaFinal'))}
              aria-describedby={mostrarError('notaFinal') ? `${base}-nota-error` : undefined}
            />
          </Campo>
        )}

        <Campo
          id={`${base}-cuatrimestre`}
          etiqueta="Cuatrimestre en que la cursaste"
          error={mostrarError('cuatrimestreCursado')}
        >
          <select
            id={`${base}-cuatrimestre`}
            value={formulario.cuatrimestreCursado}
            onChange={cambiar('cuatrimestreCursado')}
            aria-invalid={Boolean(mostrarError('cuatrimestreCursado'))}
            aria-describedby={
              mostrarError('cuatrimestreCursado') ? `${base}-cuatrimestre-error` : undefined
            }
          >
            <option value="">Elige…</option>
            {CUATRIMESTRES.map(({ valor, etiqueta }) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </select>
        </Campo>

        <Campo id={`${base}-dificultad`} etiqueta="Dificultad (opcional)">
          <select
            id={`${base}-dificultad`}
            value={formulario.dificultad}
            onChange={cambiar('dificultad')}
          >
            <option value="">Sin indicar</option>
            {DIFICULTADES.map(({ valor, etiqueta }) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </select>
        </Campo>

        <footer className={estilos.acciones}>
          {cursada && (
            <button type="button" className={estilos.quitar} onClick={quitar}>
              Quitar del expediente
            </button>
          )}
          <button type="button" className={estilos.secundario} onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className={estilos.primario}>
            Guardar
          </button>
        </footer>
      </form>
    </dialog>
  );
}

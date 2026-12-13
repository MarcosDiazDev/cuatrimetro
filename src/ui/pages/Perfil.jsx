import { useState } from 'react';
import pensum from '../../data/pensum.json';
import { validarPasantia, validarUmbrales } from '../../domain/reglas.js';
import { descargar, importarExpediente, textoExportacion } from '../../storage/archivos.js';
import { useExpediente } from '../../state/expedienteContext.js';
import { ACCIONES } from '../../state/expedienteReducer.js';
import { AccionesExpediente } from '../components/AccionesExpediente.jsx';
import { Pagina } from '../components/Pagina.jsx';
import estilos from './Perfil.module.css';

/** Convierte los umbrales guardados en los textos del formulario. */
function aFormulario(umbrales = {}) {
  return {
    aprobar: String(umbrales.aprobar ?? 70),
    notify: String(umbrales.notify ?? 88),
    gpaBeca: String(umbrales.gpaBeca ?? 3.8),
    pisoMateria: String(umbrales.pisoMateria ?? 80),
    objetivoA: String(umbrales.objetivos?.a ?? 90),
    objetivoB: String(umbrales.objetivos?.b ?? 80),
    objetivoC: String(umbrales.objetivos?.c ?? 70),
    avisarPiso: umbrales.avisarPiso ?? true,
  };
}

function Campo({ id, etiqueta, valor, onChange, error, min, max, step = 'any' }) {
  return (
    <div className={estilos.campo}>
      <label className={estilos.etiqueta} htmlFor={id}>
        {etiqueta}
      </label>
      <input
        id={id}
        className={estilos.input}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={valor}
        onChange={(evento) => onChange(evento.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <span id={`${id}-error`} className={estilos.errorCampo}>
          {error}
        </span>
      )}
    </div>
  );
}

/** Página de configuración: reglas de la beca, pasantía y expediente. */
export function Perfil() {
  const { datos, dispatch } = useExpediente();
  const { configuracion } = datos;
  const [formulario, setFormulario] = useState(() => aFormulario(configuracion.umbrales));
  const [errores, setErrores] = useState({});
  const [estadoReglas, setEstadoReglas] = useState(null);
  const [horas, setHoras] = useState(String(configuracion.pasantiaHorasAcumuladas ?? 0));
  const [errorHoras, setErrorHoras] = useState(null);
  const [estadoHoras, setEstadoHoras] = useState(null);
  const [errorImportacion, setErrorImportacion] = useState(null);

  const cambiar = (campo, valor) => {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
    setEstadoReglas(null);
  };

  const guardarReglas = (evento) => {
    evento.preventDefault();
    const resultado = validarUmbrales({
      aprobar: formulario.aprobar,
      notify: formulario.notify,
      gpaBeca: formulario.gpaBeca,
      pisoMateria: formulario.pisoMateria,
      objetivos: {
        a: formulario.objetivoA,
        b: formulario.objetivoB,
        c: formulario.objetivoC,
      },
      avisarPiso: formulario.avisarPiso,
    });

    if (!resultado.valida) {
      setErrores(resultado.errores);
      setEstadoReglas(null);
      return;
    }

    dispatch({ tipo: ACCIONES.ACTUALIZAR_UMBRALES, umbrales: resultado.umbrales });
    setErrores({});
    setEstadoReglas('Reglas guardadas.');
  };

  const descartarReglas = () => {
    setFormulario(aFormulario(configuracion.umbrales));
    setErrores({});
    setEstadoReglas(null);
  };

  const guardarHoras = (evento) => {
    evento.preventDefault();
    const error = validarPasantia(horas, pensum.horasPasantia);
    if (error) {
      setErrorHoras(error);
      setEstadoHoras(null);
      return;
    }
    dispatch({ tipo: ACCIONES.ACTUALIZAR_PASANTIA, horas: Number(horas) });
    setErrorHoras(null);
    setEstadoHoras('Horas guardadas.');
  };

  const cambiarTema = (tema) => {
    dispatch({ tipo: ACCIONES.ACTUALIZAR_TEMA, tema });
  };

  const exportar = () => {
    setErrorImportacion(null);
    descargar(textoExportacion(datos));
  };

  const importar = async (archivo) => {
    try {
      const importado = await importarExpediente(archivo);
      if (window.confirm('El archivo reemplazará tu expediente actual. ¿Continuar?')) {
        dispatch({ tipo: ACCIONES.REEMPLAZAR_EXPEDIENTE, expediente: importado });
        setFormulario(aFormulario(importado.configuracion?.umbrales));
        setHoras(String(importado.configuracion?.pasantiaHorasAcumuladas ?? 0));
        setErrores({});
        setErrorHoras(null);
        setEstadoReglas(null);
        setEstadoHoras(null);
        setErrorImportacion(null);
      }
    } catch (e) {
      setErrorImportacion(`No se pudo importar: ${e.message}`);
    }
  };

  const hayErrores = Object.keys(errores).length > 0;

  return (
    <Pagina
      titulo="Perfil y expediente"
      descripcion="Ajusta las reglas con las que se calculan la beca, el piso y tus objetivos."
    >
      <section className={estilos.tarjeta} aria-labelledby="perfil-reglas">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="perfil-reglas" className={estilos.tituloTarjeta}>
            Reglas de la beca
          </h2>
          <p className={estilos.ayuda}>
            Los cambios se reflejan al instante en el pensum, los promedios y la proyección.
          </p>
        </div>

        <form className={estilos.formulario} onSubmit={guardarReglas} noValidate>
          <div className={estilos.rejilla}>
            <Campo
              id="perfil-aprobar"
              etiqueta="Nota mínima para aprobar (0–100)"
              valor={formulario.aprobar}
              onChange={(valor) => cambiar('aprobar', valor)}
              error={errores.aprobar}
              min="0"
              max="100"
            />
            <Campo
              id="perfil-notify"
              etiqueta="Umbral de notify (0–100)"
              valor={formulario.notify}
              onChange={(valor) => cambiar('notify', valor)}
              error={errores.notify}
              min="0"
              max="100"
            />
            <Campo
              id="perfil-gpa"
              etiqueta="GPA mínimo para la beca (0–4)"
              valor={formulario.gpaBeca}
              onChange={(valor) => cambiar('gpaBeca', valor)}
              error={errores.gpaBeca}
              min="0"
              max="4"
              step="0.01"
            />
            <Campo
              id="perfil-piso"
              etiqueta="Piso personal (0–100)"
              valor={formulario.pisoMateria}
              onChange={(valor) => cambiar('pisoMateria', valor)}
              error={errores.pisoMateria}
              min="0"
              max="100"
            />
          </div>

          <h3 className={estilos.subtitulo}>Objetivos de nota</h3>
          <div className={estilos.rejilla}>
            <Campo
              id="perfil-objetivo-a"
              etiqueta="Objetivo A (0–100)"
              valor={formulario.objetivoA}
              onChange={(valor) => cambiar('objetivoA', valor)}
              error={errores.objetivoA}
              min="0"
              max="100"
            />
            <Campo
              id="perfil-objetivo-b"
              etiqueta="Objetivo B (0–100)"
              valor={formulario.objetivoB}
              onChange={(valor) => cambiar('objetivoB', valor)}
              error={errores.objetivoB}
              min="0"
              max="100"
            />
            <Campo
              id="perfil-objetivo-c"
              etiqueta="Objetivo C (0–100)"
              valor={formulario.objetivoC}
              onChange={(valor) => cambiar('objetivoC', valor)}
              error={errores.objetivoC}
              min="0"
              max="100"
            />
          </div>
          {errores.objetivos && (
            <p className={estilos.errorCampo} role="alert">
              {errores.objetivos}
            </p>
          )}

          <label className={estilos.check} htmlFor="perfil-avisar">
            <input
              id="perfil-avisar"
              type="checkbox"
              checked={formulario.avisarPiso}
              onChange={(evento) => cambiar('avisarPiso', evento.target.checked)}
            />
            <span>Avisar cuando una materia quede por debajo del piso</span>
          </label>

          {hayErrores && (
            <p className={estilos.errorResumen} role="alert">
              Revisa los campos marcados.
            </p>
          )}

          <div className={estilos.acciones}>
            <button type="submit" className={estilos.btnPrimario}>
              Guardar reglas
            </button>
            <button type="button" className={estilos.btnSecundario} onClick={descartarReglas}>
              Descartar cambios
            </button>
            {estadoReglas && (
              <span className={estilos.estado} role="status">
                {estadoReglas}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className={estilos.tarjeta} aria-labelledby="perfil-pasantia">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="perfil-pasantia" className={estilos.tituloTarjeta}>
            Pasantía
          </h2>
          <p className={estilos.ayuda}>
            Lleva las horas acumuladas. El pensum pide {pensum.horasPasantia} h en total.
          </p>
        </div>
        <form className={estilos.formulario} onSubmit={guardarHoras} noValidate>
          <div className={estilos.filaHoras}>
            <Campo
              id="perfil-horas"
              etiqueta={`Horas acumuladas (0–${pensum.horasPasantia})`}
              valor={horas}
              onChange={(valor) => {
                setHoras(valor);
                setErrorHoras(null);
                setEstadoHoras(null);
              }}
              error={errorHoras}
              min="0"
              max={pensum.horasPasantia}
            />
            <button type="submit" className={estilos.btnPrimario}>
              Guardar horas
            </button>
            {estadoHoras && (
              <span className={estilos.estado} role="status">
                {estadoHoras}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className={estilos.tarjeta} aria-labelledby="perfil-apariencia">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="perfil-apariencia" className={estilos.tituloTarjeta}>
            Apariencia
          </h2>
          <p className={estilos.ayuda}>
            Elige el tema de la app. Se guarda al instante en este navegador.
          </p>
        </div>
        <fieldset className={estilos.opcionesTema}>
          <legend className={estilos.etiqueta}>Tema</legend>
          <label className={estilos.opcionTema} htmlFor="perfil-tema-oscuro">
            <input
              id="perfil-tema-oscuro"
              type="radio"
              name="perfil-tema"
              value="oscuro"
              checked={(configuracion.tema ?? 'oscuro') === 'oscuro'}
              onChange={() => cambiarTema('oscuro')}
            />
            <span>Oscuro</span>
          </label>
          <label className={estilos.opcionTema} htmlFor="perfil-tema-claro">
            <input
              id="perfil-tema-claro"
              type="radio"
              name="perfil-tema"
              value="claro"
              checked={configuracion.tema === 'claro'}
              onChange={() => cambiarTema('claro')}
            />
            <span>Claro</span>
          </label>
        </fieldset>
      </section>

      <section className={estilos.tarjeta} aria-labelledby="perfil-expediente">
        <div className={estilos.cabeceraTarjeta}>
          <h2 id="perfil-expediente" className={estilos.tituloTarjeta}>
            Expediente
          </h2>
          <p className={estilos.ayuda}>
            Descarga una copia de tus materias y reglas, o restaura un archivo exportado.
          </p>
        </div>
        <AccionesExpediente onExportar={exportar} onImportar={importar} error={errorImportacion} />
      </section>
    </Pagina>
  );
}

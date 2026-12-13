import { useEffect } from 'react';
import { BarraNavegacion } from './ui/components/BarraNavegacion.jsx';
import { Historial } from './ui/pages/Historial.jsx';
import { Horario } from './ui/pages/Horario.jsx';
import { NoEncontrada } from './ui/pages/NoEncontrada.jsx';
import { Pensum } from './ui/pages/Pensum.jsx';
import { Perfil } from './ui/pages/Perfil.jsx';
import { Promedios } from './ui/pages/Promedios.jsx';
import { Proyeccion } from './ui/pages/Proyeccion.jsx';
import { RUTAS, tituloDeRuta } from './ui/router/rutas.js';
import { useRuta } from './ui/router/useRuta.js';
import { useExpediente } from './state/expedienteContext.js';
import estilos from './App.module.css';

function contenidoDeRuta(ruta) {
  switch (ruta) {
    case RUTAS.PENSUM:
      return <Pensum />;
    case RUTAS.PROMEDIOS:
      return <Promedios />;
    case RUTAS.PROYECCION:
      return <Proyeccion />;
    case RUTAS.HORARIO:
      return <Horario />;
    case RUTAS.HISTORIAL:
      return <Historial />;
    case RUTAS.PERFIL:
      return <Perfil />;
    default:
      return <NoEncontrada />;
  }
}

function App() {
  const ruta = useRuta();
  const { datos } = useExpediente();
  const tema = datos.configuracion?.tema === 'claro' ? 'claro' : 'oscuro';

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'claro' ? '#f5f4fb' : '#0b0b12');
  }, [tema]);

  useEffect(() => {
    document.title = `${tituloDeRuta(ruta)} · Cuatrímetro`;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [ruta]);

  return (
    <div className={estilos.app}>
      <BarraNavegacion ruta={ruta} />
      {contenidoDeRuta(ruta)}
    </div>
  );
}

export default App;

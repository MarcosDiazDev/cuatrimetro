/** Rutas de la aplicación. */
export const RUTAS = {
  PENSUM: '/',
  PROMEDIOS: '/promedios',
  PROYECCION: '/proyeccion',
  HORARIO: '/horario',
  HISTORIAL: '/historial',
  PERFIL: '/perfil',
};

/** Enlaces de la barra de navegación, en orden. */
export const NAVEGACION = [
  { ruta: RUTAS.PENSUM, etiqueta: 'Pensum', titulo: 'Pensum' },
  { ruta: RUTAS.PROMEDIOS, etiqueta: 'Promedios', titulo: 'Promedios y beca' },
  { ruta: RUTAS.PROYECCION, etiqueta: 'Proyección', titulo: 'Proyección y selección' },
  { ruta: RUTAS.HORARIO, etiqueta: 'Horario', titulo: 'Horario y calendario' },
  { ruta: RUTAS.HISTORIAL, etiqueta: 'Historial', titulo: 'Historial y logros' },
  { ruta: RUTAS.PERFIL, etiqueta: 'Perfil', titulo: 'Perfil y expediente' },
];

/**
 * Deja una ruta en su forma canónica: sin barras finales y con `/` para la raíz.
 * @param {string} pathname
 */
export function normalizarRuta(pathname) {
  if (typeof pathname !== 'string' || pathname === '') return RUTAS.PENSUM;
  const limpia = pathname.replace(/\/+$/, '');
  return limpia === '' ? RUTAS.PENSUM : limpia;
}

/** Título del documento para una ruta. */
export function tituloDeRuta(ruta) {
  return NAVEGACION.find((item) => item.ruta === ruta)?.titulo ?? 'Página no encontrada';
}

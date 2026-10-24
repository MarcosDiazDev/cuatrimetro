import { useSyncExternalStore } from 'react';
import { normalizarRuta } from './rutas.js';

/** Evento interno para avisar de un cambio hecho con `navegar`. */
const EVENTO_NAVEGACION = 'cuatrimetro:navegacion';

function rutaActual() {
  if (typeof window === 'undefined') return '/';
  return normalizarRuta(window.location.pathname);
}

function suscribir(aviso) {
  window.addEventListener('popstate', aviso);
  window.addEventListener(EVENTO_NAVEGACION, aviso);
  return () => {
    window.removeEventListener('popstate', aviso);
    window.removeEventListener(EVENTO_NAVEGACION, aviso);
  };
}

/**
 * Ruta actual, sincronizada con `pushState`, `replaceState` y los botones del
 * navegador. No necesita un provider: es una única fuente en `window`.
 */
export function useRuta() {
  return useSyncExternalStore(suscribir, rutaActual, () => '/');
}

/**
 * Cambia la ruta sin recargar la página.
 * @param {string} ruta
 * @param {{ reemplazar?: boolean }} [opciones]
 */
export function navegar(ruta, { reemplazar = false } = {}) {
  if (typeof window === 'undefined') return;
  const destino = normalizarRuta(ruta);
  if (rutaActual() === destino) return;
  if (reemplazar) window.history.replaceState({}, '', destino);
  else window.history.pushState({}, '', destino);
  window.dispatchEvent(new Event(EVENTO_NAVEGACION));
}

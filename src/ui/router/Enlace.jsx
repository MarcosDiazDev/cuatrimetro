import { navegar } from './useRuta.js';

/**
 * Enlace interno. Deja que el navegador haga su trabajo con clic medio, Ctrl,
 * Shift, Alt o `target` externo; en un clic normal cambia la ruta sin recargar.
 */
export function Enlace({ href, onClick, children, ...props }) {
  const manejarClic = (evento) => {
    onClick?.(evento);
    if (evento.defaultPrevented) return;
    if (evento.button !== 0) return;
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    if (props.target && props.target !== '_self') return;
    evento.preventDefault();
    navegar(href);
  };

  return (
    <a href={href} onClick={manejarClic} {...props}>
      {children}
    </a>
  );
}

import { createContext, useContext } from 'react';

export const ExpedienteContext = createContext(null);

/**
 * Devuelve `{ datos, dispatch, errorCarga }` del expediente central.
 * Falla si se usa fuera de `ExpedienteProvider`.
 */
export function useExpediente() {
  const contexto = useContext(ExpedienteContext);
  if (contexto === null) {
    throw new Error('useExpediente debe usarse dentro de ExpedienteProvider');
  }
  return contexto;
}

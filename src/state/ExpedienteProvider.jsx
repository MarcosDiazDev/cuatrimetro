import { useEffect, useReducer, useState } from 'react';
import { cargar, guardar } from '../storage/almacen.js';
import { ExpedienteContext } from './expedienteContext.js';
import { expedienteReducer } from './expedienteReducer.js';

/**
 * Sostiene el expediente en memoria: lo carga del almacén al arrancar, expone
 * el `dispatch` y lo vuelve a guardar cada vez que cambia. `errorCarga` trae el
 * motivo si lo guardado estaba dañado.
 * @param {{ children: import('react').ReactNode, almacen?: Storage }} props
 */
export function ExpedienteProvider({ children, almacen }) {
  const [carga] = useState(() => cargar(almacen));
  const [datos, dispatch] = useReducer(expedienteReducer, carga.datos);

  useEffect(() => {
    // Mientras `datos` sea el mismo objeto que se cargó, no hay nada nuevo que guardar.
    if (datos === carga.datos) return;
    guardar(datos, almacen);
  }, [datos, carga, almacen]);

  return (
    <ExpedienteContext.Provider value={{ datos, dispatch, errorCarga: carga.error }}>
      {children}
    </ExpedienteContext.Provider>
  );
}

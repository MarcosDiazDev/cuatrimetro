import { useEffect, useReducer, useRef, useState } from 'react';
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
  const esPrimeraVez = useRef(true);

  useEffect(() => {
    if (esPrimeraVez.current) {
      esPrimeraVez.current = false;
      return;
    }
    guardar(datos, almacen);
  }, [datos, almacen]);

  return (
    <ExpedienteContext.Provider value={{ datos, dispatch, errorCarga: carga.error }}>
      {children}
    </ExpedienteContext.Provider>
  );
}

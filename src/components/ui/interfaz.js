import { createContext, useContext } from "react";

// Juego de componentes visuales que usa cada versión de la app:
//   Versión 1 -> Boton y Etiqueta de taskflow-ui (los de clase)
//   Versión 2 -> BotonPropio y EtiquetaPropia (diseño propio)
// Las pantallas piden los componentes con useInterfaz(), así el código es el mismo
// en las dos versiones y solo cambia el estilo de los botones.
export const InterfazContext = createContext(null);

export function useInterfaz() {
  const interfaz = useContext(InterfazContext);
  if (!interfaz) throw new Error("useInterfaz debe usarse dentro de InterfazContext");
  return interfaz;
}

/**
 * Identidades compartidas entre la franja de cuatrimestres y el panel de
 * materias, para que la pestaña y el panel se enlacen entre sí (ARIA).
 */

/** Id de cada pestaña de la franja. */
export const idPestana = (cuatrimestre) => `cuatrimestre-${cuatrimestre}`;

/** Id del panel que muestra el cuatrimestre activo. */
export const idPanelCuatrimestre = 'panel-cuatrimestre';

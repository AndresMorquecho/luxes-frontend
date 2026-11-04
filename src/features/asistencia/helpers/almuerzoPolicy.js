// Mantener en sincronía con la política de marcación del backend.
export const INICIO_VENTANA_ALMUERZO_MIN = 12 * 60;
export const FIN_VENTANA_ALMUERZO_MIN = 14 * 60;
export const DURACION_ALMUERZO_MIN = 60;
export const VENTANA_ALMUERZO_LABEL = '12:00 - 14:00';

export function puedeIniciarAlmuerzo(ahora = new Date()) {
  const ecuador = new Date(ahora.getTime() - 5 * 60 * 60 * 1000);
  const minutos = ecuador.getUTCHours() * 60 + ecuador.getUTCMinutes();
  return minutos >= INICIO_VENTANA_ALMUERZO_MIN && minutos <= FIN_VENTANA_ALMUERZO_MIN;
}

export function getRegresoAlmuerzoLabel(inicio) {
  const regreso = new Date(new Date(inicio).getTime() + DURACION_ALMUERZO_MIN * 60000);
  return regreso.toLocaleTimeString('es-EC', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Guayaquil',
  });
}

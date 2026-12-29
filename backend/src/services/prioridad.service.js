import { calendarioLaboral } from './diasInhabiles.service.js';
import { fechaISO, hoyISO } from '../utils/fechas.js';

// Avance por días hábiles: los fines de semana y festivos no suman avance.
// El día de hoy cuenta en proporción a la hora, para que la barra avance durante la jornada.
export function calcularAvance(fechaInicio, fechaObjetivo) {
  if (!fechaInicio || !fechaObjetivo) return 0;
  const c = calendarioLaboral();
  const inicio = fechaISO(fechaInicio);
  const fin = fechaISO(fechaObjetivo);
  const hoy = hoyISO();
  if (hoy < inicio) return 0;
  if (hoy > fin) return 100;

  const total = c.habilesEntre(inicio, fin);
  if (total === 0) return 0;
  let transcurridos = c.habilesEntre(inicio, c.sumar(hoy, -1));
  if (c.esHabil(hoy)) {
    const ahora = new Date();
    transcurridos += (ahora.getHours() * 60 + ahora.getMinutes()) / 1440;
  }
  return Math.max(0, Math.min(100, Math.round((transcurridos / total) * 100)));
}

// Avance a mostrar: congelado si está pausada, fijo si el seguimiento es manual,
// o calculado por fechas si es automático.
export function avanceEfectivo(row) {
  if (row.pausada) return row.avance_congelado ?? 0;
  if (row.modo_avance === 'manual' && row.avance_manual != null) return row.avance_manual;
  return calcularAvance(row.fecha_inicio || row.fecha_aprobacion, row.fecha_objetivo);
}

// Días hábiles que faltan para la fecha objetivo (0 = vence hoy, negativo = vencida).
export function diasRestantes(fechaObjetivo) {
  if (!fechaObjetivo) return null;
  const c = calendarioLaboral();
  const fin = fechaISO(fechaObjetivo);
  const hoy = hoyISO();
  if (fin >= hoy) return c.habilesEntre(c.sumar(hoy, 1), fin);
  // Si hoy es fin de semana o festivo el conteo daría 0, pero ya está vencida.
  return -Math.max(1, c.habilesEntre(c.sumar(fin, 1), hoy));
}

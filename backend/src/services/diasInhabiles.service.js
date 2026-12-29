import { pool } from '../config/db.js';
import { crearCalendario } from '../utils/diasHabiles.js';
import { fechaISO } from '../utils/fechas.js';

let calendario = crearCalendario();

export function calendarioLaboral() {
  return calendario;
}

// Vuelve a leer los días de la empresa. Si la tabla aún no existe (falta la migración 011)
// sigue funcionando solo con fines de semana y festivos de ley.
export async function refrescarDiasInhabiles() {
  try {
    const { rows } = await pool.query('SELECT fecha, descripcion FROM dias_inhabiles');
    calendario = crearCalendario(rows.map((r) => ({ fecha: fechaISO(r.fecha), descripcion: r.descripcion })));
  } catch (err) {
    console.error('No se pudieron leer los días no laborables de la empresa:', err.message);
  }
}

// Valida un rango y recorre al siguiente día hábil la fecha que caiga en día no laborable.
export function normalizarRango(inicio, fin) {
  const c = calendario;
  const nuevoInicio = c.siguienteHabil(inicio);
  let nuevoFin = c.siguienteHabil(fin);
  if (nuevoFin < nuevoInicio) nuevoFin = nuevoInicio;
  return { inicio: nuevoInicio, fin: nuevoFin };
}

// Recorre al siguiente día hábil las fechas de las actividades en curso que caigan en día no laborable.
export async function ajustarActividadesADiasHabiles() {
  const { rows } = await pool.query(
    `SELECT id, fecha_inicio, fecha_objetivo FROM solicitudes
     WHERE estado = 'aprobada' AND completada = false AND fecha_objetivo IS NOT NULL`
  );
  let movidas = 0;
  for (const r of rows) {
    const inicio = fechaISO(r.fecha_inicio) || fechaISO(r.fecha_objetivo);
    const fin = fechaISO(r.fecha_objetivo);
    const nuevo = normalizarRango(inicio, fin);
    if (nuevo.inicio !== fechaISO(r.fecha_inicio) || nuevo.fin !== fin) {
      await pool.query('UPDATE solicitudes SET fecha_inicio = $1, fecha_objetivo = $2 WHERE id = $3', [nuevo.inicio, nuevo.fin, r.id]);
      movidas++;
    }
  }
  return movidas;
}

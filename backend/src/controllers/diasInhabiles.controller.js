import { pool } from '../config/db.js';
import { festivosDeLey } from '../utils/diasHabiles.js';
import { esFechaISO, fechaISO } from '../utils/fechas.js';
import { refrescarDiasInhabiles, ajustarActividadesADiasHabiles } from '../services/diasInhabiles.service.js';

// Días no laborables de un rango de años: los de ley (calculados) y los que agregó la empresa.
export async function listar(req, res) {
  const actual = new Date().getFullYear();
  const desde = Number(req.query.desde) || actual - 1;
  const hasta = Number(req.query.hasta) || actual + 1;
  if (hasta < desde || hasta - desde > 10) {
    return res.status(400).json({ detail: 'Rango de años inválido' });
  }

  const deLey = [];
  for (let anio = desde; anio <= hasta; anio++) {
    deLey.push(...festivosDeLey(anio).map((f) => ({ ...f, origen: 'ley' })));
  }
  const { rows } = await pool.query(
    `SELECT fecha, descripcion FROM dias_inhabiles
     WHERE fecha BETWEEN make_date($1, 1, 1) AND make_date($2, 12, 31)`,
    [desde, hasta]
  );
  const deEmpresa = rows.map((r) => ({ fecha: fechaISO(r.fecha), descripcion: r.descripcion, origen: 'empresa' }));

  const dias = [...deLey, ...deEmpresa].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return res.json({ dias });
}

export async function agregar(req, res) {
  const fecha = String(req.body.fecha || '');
  const descripcion = String(req.body.descripcion || '').trim();
  if (!esFechaISO(fecha)) {
    return res.status(400).json({ detail: 'Indica una fecha válida' });
  }
  if (!descripcion || descripcion.length > 150) {
    return res.status(400).json({ detail: 'Escribe el motivo (máximo 150 caracteres)' });
  }
  const anio = Number(fecha.slice(0, 4));
  if (festivosDeLey(anio).some((f) => f.fecha === fecha)) {
    return res.status(409).json({ detail: 'Ese día ya es festivo por ley; no hace falta agregarlo' });
  }

  await pool.query(
    `INSERT INTO dias_inhabiles (fecha, descripcion, creado_por) VALUES ($1, $2, $3)
     ON CONFLICT (fecha) DO UPDATE SET descripcion = EXCLUDED.descripcion`,
    [fecha, descripcion, req.user.id]
  );
  await refrescarDiasInhabiles();
  // Las actividades en curso que tenían inicio o terminación ese día se recorren al siguiente día hábil.
  const recorridas = await ajustarActividadesADiasHabiles();
  return res.status(201).json({ ok: true, recorridas });
}

export async function quitar(req, res) {
  const { fecha } = req.params;
  if (!esFechaISO(fecha)) {
    return res.status(400).json({ detail: 'Fecha inválida' });
  }
  const { rowCount } = await pool.query('DELETE FROM dias_inhabiles WHERE fecha = $1', [fecha]);
  if (rowCount === 0) {
    return res.status(404).json({ detail: 'Ese día no está en la lista de la empresa' });
  }
  await refrescarDiasInhabiles();
  return res.json({ ok: true });
}

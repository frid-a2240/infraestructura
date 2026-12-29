// Recorre al siguiente día hábil las fechas de inicio y terminación de las actividades en curso
// que caen en sábado, domingo o festivo. Se corre una vez después de la migración 011:
//   node src/db/ajustarDiasHabiles.js
import { pool } from '../config/db.js';
import { refrescarDiasInhabiles, ajustarActividadesADiasHabiles } from '../services/diasInhabiles.service.js';

try {
  await refrescarDiasInhabiles();
  const recorridas = await ajustarActividadesADiasHabiles();
  console.log(`Actividades recorridas al siguiente día hábil: ${recorridas}`);
} catch (err) {
  console.error('Error ajustando las fechas:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

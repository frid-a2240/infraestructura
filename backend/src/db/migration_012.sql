-- Migración 012: observación al marcar una actividad como completada.
-- La evidencia (fotos) ahora es opcional; si no se sube, la observación es obligatoria.

ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS comentario_cierre TEXT;

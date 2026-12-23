-- Migración 010: conformidad del solicitante al completar su solicitud.
-- conformidad: NULL = no aplica (actividades de administración o cerradas antes de esta función),
-- 'pendiente' = completada, esperando que el solicitante diga si quedó conforme, 'conforme' = cerrada.

ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS conformidad VARCHAR(15);
ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS fecha_conformidad TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'solicitudes_conformidad_check') THEN
    ALTER TABLE solicitudes ADD CONSTRAINT solicitudes_conformidad_check
      CHECK (conformidad IS NULL OR conformidad IN ('pendiente', 'conforme'));
  END IF;
END $$;

-- Cada vez que el solicitante no queda conforme, con su motivo (puede pasar más de una vez).
CREATE TABLE IF NOT EXISTS solicitud_inconformidades (
  id SERIAL PRIMARY KEY,
  solicitud_id INTEGER NOT NULL REFERENCES solicitudes(id) ON DELETE CASCADE,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  motivo TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inconformidades_solicitud ON solicitud_inconformidades(solicitud_id);

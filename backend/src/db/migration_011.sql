-- Migración 011: días no laborables que agrega la empresa (Semana Santa, elecciones, etc.).
-- Los festivos de la Ley Federal del Trabajo (art. 74) y los fines de semana no se guardan:
-- el sistema los calcula solo.

CREATE TABLE IF NOT EXISTS dias_inhabiles (
  fecha DATE PRIMARY KEY,
  descripcion VARCHAR(150) NOT NULL,
  creado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

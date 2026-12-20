-- Última compilación de targets.mind. Una sola fila (singleton).
CREATE TABLE IF NOT EXISTS ar_build (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  targets_url  TEXT NOT NULL,
  compiled_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

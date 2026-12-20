-- Tabla de pictogramas.
-- target_index es la posición de la imagen dentro de public/ar/targets.mind.
-- Es NULL hasta que el pictograma se compila en targets.mind; mientras tanto no aparece en la RA.
CREATE TABLE IF NOT EXISTS pictograms (
  id           TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9-]+$'),
  label        TEXT NOT NULL,
  video_url    TEXT NOT NULL,
  image_url    TEXT NOT NULL,
  target_index INTEGER UNIQUE,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

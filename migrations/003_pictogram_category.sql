-- Categoría de cada pictograma (agrupa las tarjetas y define su color).
-- Sin DEFAULT: los pictogramas existentes reciben su categoría con la siembra (solo si está vacía).
ALTER TABLE pictograms ADD COLUMN IF NOT EXISTS category TEXT
  CHECK (category IS NULL OR category IN ('calma', 'cuerpo', 'higiene', 'social'));

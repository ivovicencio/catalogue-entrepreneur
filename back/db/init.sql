CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS tiendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  nombre VARCHAR(150) NOT NULL,
  whatsapp VARCHAR(40) NOT NULL,
  color_principal VARCHAR(20) NOT NULL DEFAULT '#111827',
  logo_url TEXT NOT NULL DEFAULT '',
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  upload_key VARCHAR(120) NOT NULL UNIQUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tienda_id UUID NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  nombre VARCHAR(180) NOT NULL,
  precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  categoria VARCHAR(100) NOT NULL DEFAULT 'General',
  imagen_url TEXT NOT NULL DEFAULT '',
  variantes JSONB NOT NULL DEFAULT '[]'::jsonb,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_productos_tienda_id ON productos(tienda_id);

INSERT INTO tiendas (slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key)
VALUES (
  'del-rey',
  'Del Rey Calzados',
  '5492991234567',
  '#1e293b',
  '',
  TRUE,
  'key_del_rey_123456'
)
ON CONFLICT (slug) DO NOTHING;
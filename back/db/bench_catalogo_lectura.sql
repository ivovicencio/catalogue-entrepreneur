\set idx random(1, 2)
SELECT id, slug, nombre, whatsapp, color_principal, logo_url, activa, creado_en
FROM tiendas
WHERE slug = CASE WHEN :idx = 1 THEN 'del-rey' ELSE 'mujercitas' END
  AND activa = TRUE;

SELECT p.id, p.tienda_id, p.nombre, p.precio, p.categoria, p.imagen_url, p.variantes, p.creado_en
FROM productos p
JOIN tiendas t ON t.id = p.tienda_id
WHERE t.slug = CASE WHEN :idx = 1 THEN 'del-rey' ELSE 'mujercitas' END
  AND t.activa = TRUE
ORDER BY p.creado_en DESC;
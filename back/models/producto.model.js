const { pool } = require('../config/db');

const ProductoModel = {};

const normalizarFilaProducto = (row) => ({
  ...row,
  precio: Number(row.precio),
  variantes: Array.isArray(row.variantes) ? row.variantes : []
});

ProductoModel.findAll = async () => {
  const { rows } = await pool.query(
    `SELECT id, tienda_id, nombre, precio, categoria, imagen_url, variantes, creado_en
     FROM productos
     ORDER BY creado_en DESC`
  );
  return rows.map(normalizarFilaProducto);
};

ProductoModel.findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, tienda_id, nombre, precio, categoria, imagen_url, variantes, creado_en
     FROM productos
     WHERE id = $1`,
    [id]
  );
  return rows[0] ? normalizarFilaProducto(rows[0]) : null;
};

ProductoModel.findByTienda = async (tiendaId) => {
  const { rows } = await pool.query(
    `SELECT id, tienda_id, nombre, precio, categoria, imagen_url, variantes, creado_en
     FROM productos
     WHERE tienda_id = $1
     ORDER BY creado_en DESC`,
    [tiendaId]
  );
  return rows.map(normalizarFilaProducto);
};

ProductoModel.create = async (data) => {
  const variantesJson = JSON.stringify(Array.isArray(data.variantes) ? data.variantes : []);

  const { rows } = await pool.query(
    `INSERT INTO productos (tienda_id, nombre, precio, categoria, imagen_url, variantes)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)
     RETURNING id, tienda_id, nombre, precio, categoria, imagen_url, variantes, creado_en`,
    [
      data.tienda_id,
      data.nombre,
      Number(data.precio),
      data.categoria || 'General',
      data.imagen_url || '',
      variantesJson
    ]
  );

  return normalizarFilaProducto(rows[0]);
};

ProductoModel.update = async (id, data) => {
  const actual = await ProductoModel.findById(id);
  if (!actual) return null;

  const nombreFinal = data.nombre !== undefined ? data.nombre : actual.nombre;
  const precioFinal = data.precio !== undefined ? Number(data.precio) : actual.precio;
  const categoriaFinal = data.categoria !== undefined ? data.categoria : actual.categoria;
  const imagenFinal = data.imagen_url !== undefined ? data.imagen_url : actual.imagen_url;
  const variantesFinal = data.variantes !== undefined
    ? (Array.isArray(data.variantes) ? data.variantes : actual.variantes)
    : actual.variantes;

  const { rows } = await pool.query(
    `UPDATE productos
     SET nombre = $1,
         precio = $2,
         categoria = $3,
         imagen_url = $4,
         variantes = $5::jsonb
     WHERE id = $6
     RETURNING id, tienda_id, nombre, precio, categoria, imagen_url, variantes, creado_en`,
    [
      nombreFinal,
      precioFinal,
      categoriaFinal,
      imagenFinal,
      JSON.stringify(variantesFinal),
      id
    ]
  );

  return rows[0] ? normalizarFilaProducto(rows[0]) : null;
};

ProductoModel.delete = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM productos WHERE id = $1`,
    [id]
  );
  return rowCount > 0;
};

module.exports = ProductoModel;
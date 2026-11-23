const crypto = require('crypto');
const { pool } = require('../config/db');

const TiendaModel = {};

TiendaModel.findAll = async () => {
  const { rows } = await pool.query(
    `SELECT id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en
     FROM tiendas
     ORDER BY creado_en ASC`
  );
  return rows;
};

TiendaModel.findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en
     FROM tiendas
     WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
};

TiendaModel.findBySlug = async (slug) => {
  const { rows } = await pool.query(
    `SELECT id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en
     FROM tiendas
     WHERE slug = $1`,
    [String(slug).toLowerCase().trim()]
  );
  return rows[0] || null;
};

TiendaModel.findByUploadKey = async (uploadKey) => {
  const { rows } = await pool.query(
    `SELECT id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en
     FROM tiendas
     WHERE upload_key = $1`,
    [uploadKey]
  );
  return rows[0] || null;
};

TiendaModel.create = async (data) => {
  const slugNormalizado = String(data.slug).toLowerCase().trim();
  const uploadKeyFinal = data.upload_key || `tk_${crypto.randomBytes(16).toString('hex')}`;
  const activaFinal = data.activa !== undefined ? Boolean(data.activa) : true;

  const { rows } = await pool.query(
    `INSERT INTO tiendas (slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en`,
    [
      slugNormalizado,
      data.nombre,
      data.whatsapp,
      data.color_principal || '#111827',
      data.logo_url || '',
      activaFinal,
      uploadKeyFinal
    ]
  );

  return rows[0];
};

TiendaModel.update = async (id, data) => {
  const actual = await TiendaModel.findById(id);
  if (!actual) return null;

  const slugFinal = data.slug !== undefined ? String(data.slug).toLowerCase().trim() : actual.slug;
  const nombreFinal = data.nombre !== undefined ? data.nombre : actual.nombre;
  const whatsappFinal = data.whatsapp !== undefined ? data.whatsapp : actual.whatsapp;
  const colorFinal = data.color_principal !== undefined ? data.color_principal : actual.color_principal;
  const logoFinal = data.logo_url !== undefined ? data.logo_url : actual.logo_url;
  const activaFinal = data.activa !== undefined ? Boolean(data.activa) : actual.activa;

  const { rows } = await pool.query(
    `UPDATE tiendas
     SET slug = $1,
         nombre = $2,
         whatsapp = $3,
         color_principal = $4,
         logo_url = $5,
         activa = $6
     WHERE id = $7
     RETURNING id, slug, nombre, whatsapp, color_principal, logo_url, activa, upload_key, creado_en`,
    [slugFinal, nombreFinal, whatsappFinal, colorFinal, logoFinal, activaFinal, id]
  );

  return rows[0] || null;
};

TiendaModel.delete = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM tiendas WHERE id = $1`,
    [id]
  );
  return rowCount > 0;
};

module.exports = TiendaModel;
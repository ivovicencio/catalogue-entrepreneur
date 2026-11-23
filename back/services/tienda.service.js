const TiendaModel = require('../models/tienda.model');

const TiendaService = {};

const crearErrorNegocio = (mensaje, statusCode) => {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
};

TiendaService.listarTiendas = async () => {
  return await TiendaModel.findAll();
};

TiendaService.obtenerPorId = async (id) => {
  const tienda = await TiendaModel.findById(id);
  if (!tienda) {
    throw crearErrorNegocio('Tienda no encontrada.', 404);
  }
  return tienda;
};

TiendaService.obtenerPorSlug = async (slug) => {
  const tienda = await TiendaModel.findBySlug(slug);
  if (!tienda) {
    throw crearErrorNegocio('Tienda no encontrada.', 404);
  }
  return tienda;
};

TiendaService.crearTienda = async (data) => {
  if (!data.slug || !data.nombre || !data.whatsapp) {
    throw crearErrorNegocio('Los campos slug, nombre y whatsapp son obligatorios.', 400);
  }

  const slugLimpio = String(data.slug).toLowerCase().trim();
  const existente = await TiendaModel.findBySlug(slugLimpio);
  if (existente) {
    throw crearErrorNegocio('Ya existe una tienda con ese slug.', 409);
  }

  return await TiendaModel.create({
    ...data,
    slug: slugLimpio
  });
};

TiendaService.actualizarTienda = async (id, data) => {
  const actual = await TiendaModel.findById(id);
  if (!actual) {
    throw crearErrorNegocio('Tienda no encontrada.', 404);
  }

  if (data.slug) {
    const slugLimpio = String(data.slug).toLowerCase().trim();
    const duplicada = await TiendaModel.findBySlug(slugLimpio);
    if (duplicada && duplicada.id !== id) {
      throw crearErrorNegocio('Ese slug ya está en uso por otra tienda.', 409);
    }
  }

  return await TiendaModel.update(id, data);
};

TiendaService.eliminarTienda = async (id) => {
  const eliminada = await TiendaModel.delete(id);
  if (!eliminada) {
    throw crearErrorNegocio('Tienda no encontrada.', 404);
  }
};

module.exports = TiendaService;
const TiendaModel = require('../models/tienda.model');
const ProductoModel = require('../models/producto.model');

const CatalogoService = {};

const crearErrorNegocio = (mensaje, statusCode) => {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
};

CatalogoService.obtenerCatalogoPorSlug = async (slug) => {
  const tienda = await TiendaModel.findBySlug(slug);
  if (!tienda) {
    throw crearErrorNegocio('Tienda no encontrada.', 404);
  }

  if (!tienda.activa) {
    throw crearErrorNegocio('Este catálogo no está disponible actualmente.', 403);
  }

  const productos = await ProductoModel.findByTienda(tienda.id);

  const { upload_key, ...tiendaPublica } = tienda;

  return {
    tienda: tiendaPublica,
    productos
  };
};

module.exports = CatalogoService;
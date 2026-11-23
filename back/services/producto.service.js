const ProductoModel = require('../models/producto.model');
const TiendaModel = require('../models/tienda.model');
const ImagenService = require('./imagen.service');

const ProductoService = {};

const crearErrorNegocio = (mensaje, statusCode) => {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
};

ProductoService.listarProductos = async () => {
  return await ProductoModel.findAll();
};

ProductoService.listarPorTienda = async (tiendaId) => {
  const tienda = await TiendaModel.findById(tiendaId);
  if (!tienda) {
    throw crearErrorNegocio('La tienda especificada no existe.', 404);
  }
  return await ProductoModel.findByTienda(tiendaId);
};

ProductoService.obtenerPorId = async (id) => {
  const producto = await ProductoModel.findById(id);
  if (!producto) {
    throw crearErrorNegocio('Producto no encontrado.', 404);
  }
  return producto;
};

ProductoService.crearProducto = async (data, tiendaAutenticada, archivoImagen = null) => {
  if (!data.nombre || data.precio === undefined) {
    throw crearErrorNegocio('Los campos nombre y precio son obligatorios.', 400);
  }

  const precioNumerico = Number(data.precio);
  if (Number.isNaN(precioNumerico) || precioNumerico < 0) {
    throw crearErrorNegocio('El precio del producto no puede ser negativo ni inválido.', 400);
  }

  if (!tiendaAutenticada || !tiendaAutenticada.activa) {
    throw crearErrorNegocio('Tienda no autorizada o inactiva para crear productos.', 403);
  }

  let variantesNormalizadas = data.variantes;
  if (typeof variantesNormalizadas === 'string') {
    try {
      variantesNormalizadas = JSON.parse(variantesNormalizadas);
    } catch {
      variantesNormalizadas = variantesNormalizadas
        .split(',')
        .map(v => v.trim())
        .filter(Boolean);
    }
  }

  let imagenUrlFinal = data.imagen_url || '';
  if (archivoImagen && archivoImagen.buffer) {
    imagenUrlFinal = await ImagenService.procesarYGuardarProductoImagen(
      archivoImagen.buffer,
      tiendaAutenticada
    );
  }

  return await ProductoModel.create({
    ...data,
    precio: precioNumerico,
    variantes: Array.isArray(variantesNormalizadas) ? variantesNormalizadas : [],
    imagen_url: imagenUrlFinal,
    tienda_id: tiendaAutenticada.id
  });
};

ProductoService.actualizarProducto = async (id, data) => {
  const productoActual = await ProductoModel.findById(id);
  if (!productoActual) {
    throw crearErrorNegocio('Producto no encontrado.', 404);
  }

  if (data.precio !== undefined) {
    const precioNumerico = Number(data.precio);
    if (Number.isNaN(precioNumerico) || precioNumerico < 0) {
      throw crearErrorNegocio('El precio del producto no puede ser negativo ni inválido.', 400);
    }
  }

  return await ProductoModel.update(id, data);
};

ProductoService.eliminarProducto = async (id) => {
  const productoActual = await ProductoModel.findById(id);
  if (!productoActual) {
    throw crearErrorNegocio('Producto no encontrado.', 404);
  }
  await ProductoModel.delete(id);
};

module.exports = ProductoService;
const TiendaService = require('../services/tienda.service');
const tiendaCtrl = {};

tiendaCtrl.getTiendas = async (req, res) => {
  try {
    const tiendas = await TiendaService.listarTiendas();
    res.json(tiendas);
  } catch (error) {
    res.status(error.statusCode || 500).json({ status: '0', msg: error.message });
  }
};

tiendaCtrl.createTienda = async (req, res) => {
  try {
    const tienda = await TiendaService.crearTienda(req.body);
    res.status(201).json({ status: '1', msg: 'Tienda creada.', tienda });
  } catch (error) {
    res.status(error.statusCode || 400).json({ status: '0', msg: error.message });
  }
};

tiendaCtrl.getTiendaBySlug = async (req, res) => {
  try {
    const tienda = await TiendaService.obtenerPorSlug(req.params.slug);
    res.json({
      id: tienda.id,
      slug: tienda.slug,
      nombre: tienda.nombre,
      whatsapp: tienda.whatsapp,
      color_principal: tienda.color_principal,
      logo_url: tienda.logo_url,
      activa: tienda.activa,
      creado_en: tienda.creado_en
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ status: '0', msg: error.message });
  }
};

tiendaCtrl.editTienda = async (req, res) => {
  try {
    const updated = await TiendaService.actualizarTienda(req.params.id, req.body);
    res.json({ status: '1', msg: 'Tienda actualizada.', tienda: updated });
  } catch (error) {
    res.status(error.statusCode || 400).json({ status: '0', msg: error.message });
  }
};

tiendaCtrl.deleteTienda = async (req, res) => {
  try {
    await TiendaService.eliminarTienda(req.params.id);
    res.json({ status: '1', msg: 'Tienda eliminada.' });
  } catch (error) {
    res.status(error.statusCode || 400).json({ status: '0', msg: error.message });
  }
};

module.exports = tiendaCtrl;
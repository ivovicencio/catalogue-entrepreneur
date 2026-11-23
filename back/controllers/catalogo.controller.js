const CatalogoService = require('../services/catalogo.service');
const catalogoCtrl = {};

catalogoCtrl.getCatalogoBySlug = async (req, res) => {
  try {
    const catalogo = await CatalogoService.obtenerCatalogoPorSlug(req.params.slug);
    res.json(catalogo);
  } catch (error) {
    res.status(error.statusCode || 500).json({ status: '0', msg: error.message });
  }
};

module.exports = catalogoCtrl;
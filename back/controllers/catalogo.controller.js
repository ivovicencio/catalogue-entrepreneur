const crypto = require('crypto');
const CatalogoService = require('../services/catalogo.service');

const catalogoCtrl = {};

catalogoCtrl.getCatalogoBySlug = async (req, res) => {
  try {
    const catalogo = await CatalogoService.obtenerCatalogoPorSlug(req.params.slug);
    const bodyJson = JSON.stringify(catalogo);
    const etag = `"${crypto.createHash('sha256').update(bodyJson).digest('hex')}"`;

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.set('ETag', etag);

    if (req.headers['if-none-match'] === etag) {
      return res.status(304).end();
    }

    return res.type('application/json').send(bodyJson);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ status: '0', msg: error.message });
  }
};

module.exports = catalogoCtrl;
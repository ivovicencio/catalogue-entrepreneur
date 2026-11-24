const test = require('node:test');
const assert = require('node:assert/strict');
const CatalogoService = require('../services/catalogo.service');
const catalogoCtrl = require('../controllers/catalogo.controller');

const crearResMock = () => {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: null,
    ended: false,
    set(k, v) { headers[k.toLowerCase()] = v; },
    type(v) { headers['content-type'] = v; return this; },
    status(code) { this.statusCode = code; return this; },
    send(payload) { this.body = payload; return this; },
    json(payload) { this.body = JSON.stringify(payload); return this; },
    end() { this.ended = true; return this; }
  };
};

test('getCatalogoBySlug envia Cache-Control, ETag, no filtra upload_key y responde 304 con If-None-Match', async () => {
  const original = CatalogoService.obtenerCatalogoPorSlug;
  CatalogoService.obtenerCatalogoPorSlug = async () => ({
    tienda: {
      id: '11111111-1111-1111-1111-111111111111',
      slug: 'del-rey',
      nombre: 'Del Rey Calzados',
      whatsapp: '5492991234567',
      color_principal: '#1e293b',
      logo_url: '',
      activa: true
    },
    productos: []
  });

  try {
    const res1 = crearResMock();
    await catalogoCtrl.getCatalogoBySlug({ params: { slug: 'del-rey' }, headers: {} }, res1);

    assert.equal(res1.statusCode, 200);
    assert.equal(res1.headers['cache-control'], 'public, max-age=30, stale-while-revalidate=60');
    assert.ok(res1.headers['etag']);
    assert.equal(res1.body.includes('upload_key'), false);

    const res2 = crearResMock();
    await catalogoCtrl.getCatalogoBySlug(
      { params: { slug: 'del-rey' }, headers: { 'if-none-match': res1.headers['etag'] } },
      res2
    );

    assert.equal(res2.statusCode, 304);
    assert.equal(res2.ended, true);
  } finally {
    CatalogoService.obtenerCatalogoPorSlug = original;
  }
});
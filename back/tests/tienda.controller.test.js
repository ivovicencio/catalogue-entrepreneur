const test = require('node:test');
const assert = require('node:assert/strict');

const servicePath = require.resolve('../services/tienda.service');
require.cache[servicePath] = {
  id: servicePath,
  filename: servicePath,
  loaded: true,
  exports: {
    obtenerPorSlug: async () => ({
      id: 'tienda-1',
      slug: 'tienda-prueba',
      nombre: 'Tienda de prueba',
      whatsapp: '123456789',
      color_principal: '#123456',
      logo_url: '',
      activa: true,
      creado_en: '2026-01-01T00:00:00.000Z',
      upload_key: 'no-debe-aparecer'
    })
  }
};

const tiendaCtrl = require('../controllers/tienda.controller');

test('el endpoint público de tienda no devuelve upload_key', async () => {
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  await tiendaCtrl.getTiendaBySlug(
    { params: { slug: 'tienda-prueba' } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.slug, 'tienda-prueba');
  assert.equal(Object.hasOwn(res.body, 'upload_key'), false);
});

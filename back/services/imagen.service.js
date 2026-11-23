const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');

const ImagenService = {};

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

const sanitizarSegmento = (valor) =>
  String(valor || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');

ImagenService.procesarYGuardarProductoImagen = async (fileBuffer, tienda) => {
  if (!fileBuffer) {
    return null;
  }

  const carpetaTienda = sanitizarSegmento(tienda?.slug || tienda?.id);
  const directorioDestino = path.join(UPLOADS_ROOT, 'productos', carpetaTienda);

  await fs.mkdir(directorioDestino, { recursive: true });

  const nombreArchivo = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const rutaCompleta = path.join(directorioDestino, nombreArchivo);

  await sharp(fileBuffer)
    .resize({
      width: 1080,
      withoutEnlargement: true
    })
    .webp({
      quality: 80
    })
    .toFile(rutaCompleta);

  return `/uploads/productos/${carpetaTienda}/${nombreArchivo}`;
};

module.exports = ImagenService;
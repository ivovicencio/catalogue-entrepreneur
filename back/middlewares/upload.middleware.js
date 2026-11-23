const multer = require('multer');

const MIME_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_TAMANO_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!MIME_PERMITIDOS.includes(file.mimetype)) {
    const err = new Error('Formato de imagen no permitido. Usá JPG, PNG o WEBP.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
};

const uploadProductoImagen = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_TAMANO_BYTES
  }
}).single('imagen');

const manejarUploadProductoImagen = (req, res, next) => {
  uploadProductoImagen(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: '0',
        msg: 'La imagen supera el límite máximo permitido de 5 MB.'
      });
    }

    return res.status(err.statusCode || 400).json({
      status: '0',
      msg: err.message || 'Error al procesar el archivo de imagen.'
    });
  });
};

module.exports = { manejarUploadProductoImagen };
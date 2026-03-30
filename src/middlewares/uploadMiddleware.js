const path = require('path');
const multer = require('multer');
const mime = require('mime-types');

const { env } = require('../config/env');
const { AppError } = require('../utils/appError');
const { buildUniqueFilename } = require('../utils/fileUtils');

const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
const allowedMimes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

const extensionToMimes = {
  '.jpg': new Set(['image/jpeg']),
  '.jpeg': new Set(['image/jpeg']),
  '.png': new Set(['image/png']),
  '.webp': new Set(['image/webp']),
  '.pdf': new Set(['application/pdf'])
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.paths.uploads),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, buildUniqueFilename(file.originalname, ext));
  }
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const guessedMime = mime.lookup(file.originalname || '') || '';
  const clientMime = (file.mimetype || '').toLowerCase();

  if (!allowedExtensions.has(ext)) {
    return cb(new AppError('Unsupported file extension.', 400));
  }

  const expectedMimes = extensionToMimes[ext] || new Set();
  const looksValidMime =
    (clientMime && allowedMimes.has(clientMime) && expectedMimes.has(clientMime)) ||
    (guessedMime && allowedMimes.has(guessedMime) && expectedMimes.has(guessedMime));

  if (!looksValidMime) {
    return cb(new AppError('File MIME type does not match extension.', 400));
  }

  cb(null, true);
}

const upload = multer({
  storage,
  limits: { fileSize: env.maxFileSizeBytes },
  fileFilter
});

const singleUpload = upload.single('file');

module.exports = {
  singleUpload
};

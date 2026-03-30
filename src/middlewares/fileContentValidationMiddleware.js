const path = require('path');

const { AppError } = require('../utils/appError');
const { readSignature } = require('../utils/fileSignature');
const { deleteIfExists } = require('../utils/fileUtils');

const extToMime = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf'
};

async function validateUploadedFileContent(req, _res, next) {
  if (!req.file?.path) {
    return next(new AppError('No file uploaded.', 400));
  }

  const ext = path.extname(req.file.originalname || '').toLowerCase();
  const expectedMime = extToMime[ext];

  if (!expectedMime) {
    await deleteIfExists(req.file.path);
    return next(new AppError('Unsupported file extension.', 400));
  }

  try {
    const signature = await readSignature(req.file.path);
    if (!signature || signature.mime !== expectedMime) {
      await deleteIfExists(req.file.path);
      return next(new AppError('File content does not match declared type.', 400));
    }

    return next();
  } catch (error) {
    await deleteIfExists(req.file.path);
    return next(new AppError('Unable to validate uploaded file content.', 400));
  }
}

module.exports = {
  validateUploadedFileContent
};

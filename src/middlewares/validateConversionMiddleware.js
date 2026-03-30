const path = require('path');
const { AppError } = require('../utils/appError');
const { deleteIfExists } = require('../utils/fileUtils');

const conversionConfig = {
  image_to_pdf: ['.jpg', '.jpeg', '.png', '.webp'],
  pdf_to_png: ['.pdf'],
  compress_image: ['.jpg', '.jpeg', '.png', '.webp'],
  png_to_jpg: ['.png'],
  jpg_to_png: ['.jpg', '.jpeg'],
  webp_to_jpg: ['.webp'],
  webp_to_png: ['.webp'],
  jpg_to_webp: ['.jpg', '.jpeg'],
  png_to_webp: ['.png']
};

const qualityLevels = new Set(['low', 'medium', 'high']);

async function validateConversionRequest(req, _res, next) {
  const { conversionType, quality = 'medium' } = req.body;

  if (!conversionType || !conversionConfig[conversionType]) {
    if (req.file) await deleteIfExists(req.file.path);
    return next(new AppError('Invalid conversion type selected.', 400));
  }

  if (!req.file) {
    return next(new AppError('No file uploaded.', 400));
  }

  const ext = path.extname(req.file.originalname || '').toLowerCase();
  const allowedExts = conversionConfig[conversionType];

  if (!allowedExts.includes(ext)) {
    if (req.file) await deleteIfExists(req.file.path);
    return next(
      new AppError(
        `Selected conversion does not support ${ext || 'that file type'}.`,
        400
      )
    );
  }

  if (conversionType === 'compress_image' && !qualityLevels.has(quality)) {
    return next(new AppError('Invalid quality level. Use low, medium, or high.', 400));
  }

  req.validatedConversion = {
    conversionType,
    quality
  };

  next();
}

module.exports = {
  validateConversionRequest,
  conversionConfig
};

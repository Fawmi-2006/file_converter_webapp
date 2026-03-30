const express = require('express');

const { singleUpload } = require('../middlewares/uploadMiddleware');
const { validateUploadedFileContent } = require('../middlewares/fileContentValidationMiddleware');
const { validateConversionRequest } = require('../middlewares/validateConversionMiddleware');
const { conversionRateLimiter, downloadRateLimiter } = require('../middlewares/rateLimiter');
const { usageGuard } = require('../middlewares/usageGuard');
const {
  handleConversion,
  downloadConvertedFile
} = require('../controllers/conversionController');

const router = express.Router();

router.post(
  '/',
  conversionRateLimiter,
  singleUpload,
  validateUploadedFileContent,
  validateConversionRequest,
  usageGuard,
  handleConversion
);
router.get('/download/:token', downloadRateLimiter, downloadConvertedFile);

module.exports = router;

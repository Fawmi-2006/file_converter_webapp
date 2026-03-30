const path = require('path');
const fs = require('fs-extra');

const { env } = require('../config/env');
const { AppError } = require('../utils/appError');
const { deleteIfExists } = require('../utils/fileUtils');
const { convertFile } = require('../services/conversionService');
const { createDownloadToken, getDownloadTarget } = require('../services/linkStoreService');

async function showHomePage(_req, res) {
  res.render('index', {
    appConfig: {
      maxFileSizeMb: env.maxFileSizeMb
    }
  });
}

async function handleConversion(req, res, next) {
  let conversionResult;

  try {
    const { conversionType, quality } = req.validatedConversion;
    conversionResult = await convertFile({
      inputPath: req.file.path,
      originalName: req.file.originalname,
      conversionType,
      quality
    });

    const token = createDownloadToken(conversionResult.outputPath, conversionResult.downloadName);

    res.status(200).json({
      success: true,
      message: 'File converted successfully.',
      conversionType,
      stats: conversionResult.stats || null,
      downloadUrl: `/api/convert/download/${token}`
    });
  } catch (error) {
    if (conversionResult?.outputPath) {
      await deleteIfExists(conversionResult.outputPath);
    }
    next(error);
  } finally {
    if (req.file?.path) {
      await deleteIfExists(req.file.path);
    }
  }
}

async function downloadConvertedFile(req, res, next) {
  const { token } = req.params;
  const target = getDownloadTarget(token);

  if (!target) {
    return next(new AppError('Download link expired or invalid.', 404));
  }

  const normalizedTarget = path.resolve(target.filePath).toLowerCase();
  const normalizedConvertedDir = path.resolve(env.paths.converted).toLowerCase();

  const exists = await fs.pathExists(target.filePath);
  if (!exists || !normalizedTarget.startsWith(normalizedConvertedDir + path.sep)) {
    return next(new AppError('Converted file no longer exists.', 404));
  }

  res.download(target.filePath, target.downloadName, (error) => {
    if (error && !res.headersSent) {
      next(new AppError('Download failed.', 500));
    }
  });
}

module.exports = {
  showHomePage,
  handleConversion,
  downloadConvertedFile
};

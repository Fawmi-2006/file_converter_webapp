const path = require('path');
const fs = require('fs-extra');

const { env } = require('../config/env');
const { AppError } = require('../utils/appError');
const { deleteIfExists } = require('../utils/fileUtils');
const { convertFile } = require('../services/conversionService');
const { createDownloadToken, getDownloadTarget } = require('../services/linkStoreService');
const ConversionLog = require('../models/ConversionLog');
const { PLAN_CONFIG } = require('../config/plans');
const { getMonthlyUsage } = require('../services/usageService');

async function showHomePage(req, res) {
  const userId = req.session && req.session.userId ? req.session.userId : null;
  const plan = req.session && req.session.userPlan ? req.session.userPlan : 'free';
  const planConfig = PLAN_CONFIG[plan] || PLAN_CONFIG.free;

  let usedThisMonth = 0;
  if (userId) {
    try {
      usedThisMonth = await getMonthlyUsage(userId);
    } catch {
      // DB unavailable — show 0, not an error the user should see.
    }
  }

  res.render('index', {
    appConfig: {
      maxFileSizeMb: env.maxFileSizeMb,
      usedThisMonth,
      monthlyLimit: planConfig.monthlyConversions
    }
  });
}

async function handleConversion(req, res, next) {
  let conversionResult;
  const startedAt = Date.now();
  const userId = req.session && req.session.userId ? req.session.userId : null;
  const userPlan = req.session && req.session.userPlan ? req.session.userPlan : 'anonymous';

  try {
    const { conversionType, quality } = req.validatedConversion;
    conversionResult = await convertFile({
      inputPath: req.file.path,
      originalName: req.file.originalname,
      conversionType,
      quality
    });

    const durationMs = Date.now() - startedAt;
    const token = createDownloadToken(conversionResult.outputPath, conversionResult.downloadName);

    // Write the success log in the background — don't block the HTTP response.
    ConversionLog.create({
      userId,
      conversionType,
      inputFilename: req.file.originalname,
      inputMimeType: req.file.mimetype,
      inputSizeBytes: req.file.size,
      outputSizeBytes: conversionResult.stats ? Math.round(conversionResult.stats.afterMb * 1024 * 1024) : null,
      durationMs,
      status: 'success',
      ipAddress: req.ip || '',
      userAgent: (req.headers['user-agent'] || '').slice(0, 300),
      planAtTime: userPlan
    }).catch((err) => console.warn('ConversionLog write failed:', err.message));

    res.status(200).json({
      success: true,
      message: 'File converted successfully.',
      conversionType,
      stats: conversionResult.stats || null,
      downloadUrl: `/api/convert/download/${token}`
    });
  } catch (error) {
    // Log failures too — admin can use these for debugging and failure-rate charts.
    ConversionLog.create({
      userId,
      conversionType: req.validatedConversion ? req.validatedConversion.conversionType : 'unknown',
      inputFilename: req.file ? req.file.originalname : '',
      inputMimeType: req.file ? req.file.mimetype : '',
      inputSizeBytes: req.file ? req.file.size : 0,
      durationMs: Date.now() - startedAt,
      status: 'failed',
      errorMessage: (error.message || '').slice(0, 500),
      ipAddress: req.ip || '',
      userAgent: (req.headers['user-agent'] || '').slice(0, 300),
      planAtTime: userPlan
    }).catch((err) => console.warn('ConversionLog failure-write failed:', err.message));

    if (conversionResult && conversionResult.outputPath) {
      await deleteIfExists(conversionResult.outputPath);
    }
    next(error);
  } finally {
    if (req.file && req.file.path) {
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

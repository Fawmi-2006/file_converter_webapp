const path = require('path');
const fs = require('fs-extra');
const sharp = require('sharp');
const { PDFDocument } = require('pdf-lib');

const { env } = require('../config/env');
const { AppError } = require('../utils/appError');
const { buildUniqueFilename, toMb, deleteIfExists } = require('../utils/fileUtils');
const { zipFiles } = require('../utils/archiveUtils');
const { execFileAsync } = require('../utils/processUtils');

const qualityMap = {
  low: 45,
  medium: 70,
  high: 85
};

const outputExtensionMap = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp'
};

async function imageToPdf(inputPath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const imageBytes = await fs.readFile(inputPath);
  const pdfDoc = await PDFDocument.create();

  let embedded;
  if (ext === '.png') {
    embedded = await pdfDoc.embedPng(imageBytes);
  } else if (ext === '.jpg' || ext === '.jpeg') {
    embedded = await pdfDoc.embedJpg(imageBytes);
  } else {
    embedded = await pdfDoc.embedJpg(await sharp(inputPath).jpeg().toBuffer());
  }

  const page = pdfDoc.addPage([embedded.width, embedded.height]);
  page.drawImage(embedded, {
    x: 0,
    y: 0,
    width: embedded.width,
    height: embedded.height
  });

  const pdfBytes = await pdfDoc.save();
  const outputName = buildUniqueFilename(originalName, '.pdf');
  const outputPath = path.join(env.paths.converted, outputName);
  await fs.writeFile(outputPath, pdfBytes);

  return {
    outputPath,
    downloadName: `${path.parse(originalName).name}.pdf`
  };
}

async function pdfToPng(inputPath, originalName) {
  const tempDir = path.join(env.paths.converted, path.parse(buildUniqueFilename(`${Date.now()}-${originalName}`, '.tmp')).name);
  await fs.ensureDir(tempDir);

  const outputPrefix = path.join(tempDir, 'page');
  try {
    await execFileAsync('pdftoppm', ['-png', inputPath, outputPrefix], 30000);
  } catch (error) {
    throw new AppError(
      'PDF conversion failed. Ensure poppler-utils is installed in the deployment environment.',
      500,
      error.stderr || error.message
    );
  }

  const files = (await fs.readdir(tempDir))
    .filter((name) => name.toLowerCase().endsWith('.png'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((name) => path.join(tempDir, name));

  if (!files.length) {
    await deleteIfExists(tempDir);
    throw new AppError('No pages could be extracted from the PDF.', 500);
  }

  if (files.length === 1) {
    const singleOutput = path.join(env.paths.converted, buildUniqueFilename(originalName, '.png'));
    await fs.move(files[0], singleOutput, { overwrite: true });
    await deleteIfExists(tempDir);
    return {
      outputPath: singleOutput,
      downloadName: `${path.parse(originalName).name}.png`
    };
  }

  const zipPath = path.join(env.paths.converted, buildUniqueFilename(originalName, '.zip'));
  await zipFiles(files, zipPath);
  await deleteIfExists(tempDir);

  return {
    outputPath: zipPath,
    downloadName: `${path.parse(originalName).name}-pages.zip`
  };
}

async function convertWithSharp(inputPath, originalName, format, options = {}) {
  const outputExt = outputExtensionMap[format] || `.${format}`;
  const outputName = buildUniqueFilename(originalName, outputExt);
  const outputPath = path.join(env.paths.converted, outputName);

  await sharp(inputPath)
    .toFormat(format, options)
    .toFile(outputPath);

  return {
    outputPath,
    downloadName: `${path.parse(originalName).name}${outputExt}`
  };
}

async function compressImage(inputPath, originalName, qualityLevel) {
  const ext = path.extname(originalName).toLowerCase();
  const quality = qualityMap[qualityLevel] || qualityMap.medium;

  let result;
  if (ext === '.png') {
    result = await convertWithSharp(inputPath, originalName, 'png', {
      compressionLevel: qualityLevel === 'high' ? 9 : qualityLevel === 'low' ? 4 : 7,
      palette: true
    });
  } else if (ext === '.webp') {
    result = await convertWithSharp(inputPath, originalName, 'webp', { quality });
  } else {
    result = await convertWithSharp(inputPath, originalName, 'jpeg', { quality, mozjpeg: true });
  }

  const [inputStat, outputStat] = await Promise.all([fs.stat(inputPath), fs.stat(result.outputPath)]);
  const savings = inputStat.size > 0
    ? Number((((inputStat.size - outputStat.size) / inputStat.size) * 100).toFixed(2))
    : 0;

  return {
    ...result,
    stats: {
      beforeMb: toMb(inputStat.size),
      afterMb: toMb(outputStat.size),
      savedPercent: savings
    }
  };
}

async function convertFile({ inputPath, originalName, conversionType, quality }) {
  switch (conversionType) {
    case 'image_to_pdf':
      return imageToPdf(inputPath, originalName);
    case 'pdf_to_png':
      return pdfToPng(inputPath, originalName);
    case 'compress_image':
      return compressImage(inputPath, originalName, quality);
    case 'png_to_jpg':
      return convertWithSharp(inputPath, originalName, 'jpeg', { quality: 90, mozjpeg: true });
    case 'jpg_to_png':
      return convertWithSharp(inputPath, originalName, 'png', { compressionLevel: 9 });
    case 'webp_to_jpg':
      return convertWithSharp(inputPath, originalName, 'jpeg', { quality: 90, mozjpeg: true });
    case 'webp_to_png':
      return convertWithSharp(inputPath, originalName, 'png', { compressionLevel: 9 });
    case 'jpg_to_webp':
      return convertWithSharp(inputPath, originalName, 'webp', { quality: 90 });
    case 'png_to_webp':
      return convertWithSharp(inputPath, originalName, 'webp', { quality: 90 });
    default:
      throw new AppError('Unsupported conversion type.', 400);
  }
}

module.exports = {
  convertFile
};

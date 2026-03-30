const path = require('path');
const fs = require('fs-extra');
const sanitizeFilename = require('sanitize-filename');
const { v4: uuidv4 } = require('uuid');

const allowedGeneratedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.zip', '.tmp']);

function getSafeBaseName(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const raw = path.basename(originalName || 'file', ext);
  const sanitized = sanitizeFilename(raw).replace(/\s+/g, '-').toLowerCase();
  return sanitized || 'file';
}

function buildUniqueFilename(originalName, forcedExt) {
  const safeBase = getSafeBaseName(originalName);
  const candidateExt = (forcedExt || path.extname(originalName || '').toLowerCase() || '.tmp').toLowerCase();
  const ext = allowedGeneratedExtensions.has(candidateExt) ? candidateExt : '.tmp';
  return `${safeBase}-${uuidv4()}${ext}`;
}

async function deleteIfExists(targetPath) {
  try {
    await fs.remove(targetPath);
  } catch (error) {
  }
}

async function statIfExists(targetPath) {
  try {
    return await fs.stat(targetPath);
  } catch (error) {
    return null;
  }
}

function toMb(bytes) {
  return Number((bytes / (1024 * 1024)).toFixed(2));
}

module.exports = {
  buildUniqueFilename,
  deleteIfExists,
  statIfExists,
  toMb
};

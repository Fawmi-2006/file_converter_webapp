const fs = require('node:fs/promises');

function isPng(buffer) {
  const sig = [0x89, 0x50, 0x4e, 0x47];
  return sig.every((byte, idx) => buffer[idx] === byte);
}

function isJpeg(buffer) {
  return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function isWebp(buffer) {
  return (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  );
}

function isPdf(buffer) {
  return buffer.toString('ascii', 0, 4) === '%PDF';
}

function detectFileSignature(buffer) {
  if (isPng(buffer)) return { ext: '.png', mime: 'image/png' };
  if (isJpeg(buffer)) return { ext: '.jpg', mime: 'image/jpeg' };
  if (isWebp(buffer)) return { ext: '.webp', mime: 'image/webp' };
  if (isPdf(buffer)) return { ext: '.pdf', mime: 'application/pdf' };
  return null;
}

async function readSignature(filePath) {
  const fd = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(16);
    await fd.read(buffer, 0, 16, 0);
    return detectFileSignature(buffer);
  } finally {
    await fd.close();
  }
}

module.exports = {
  readSignature
};

const fs = require('fs-extra');
const path = require('path');
const archiver = require('archiver');

async function zipFiles(filePaths, outputPath) {
  await fs.ensureDir(path.dirname(outputPath));

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve(outputPath));
    output.on('error', reject);
    archive.on('error', reject);

    archive.pipe(output);

    for (const filePath of filePaths) {
      archive.file(filePath, { name: path.basename(filePath) });
    }

    archive.finalize();
  });
}

module.exports = {
  zipFiles
};

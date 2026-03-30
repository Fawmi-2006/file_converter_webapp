const path = require('path');
const fs = require('fs-extra');
const { execFile } = require('child_process');
require('dotenv').config();

const app = require('./app');
const { env } = require('./src/config/env');
const { connectDatabase } = require('./src/db/mongoose');
const { startCleanupScheduler } = require('./src/services/cleanupService');

function checkBinaryExists(command, args = ['-h']) {
  return new Promise((resolve) => {
    execFile(command, args, { timeout: 5000 }, (error) => {
      resolve(!error);
    });
  });
}

async function assertDirectoryWritable(dirPath) {
  await fs.ensureDir(dirPath);
  const probeFile = path.join(dirPath, `.write-check-${Date.now()}`);
  await fs.writeFile(probeFile, 'ok');
  await fs.remove(probeFile);
}

async function bootstrap() {
  const uploadDir = path.join(__dirname, 'uploads');
  const convertedDir = path.join(__dirname, 'converted');

  await assertDirectoryWritable(uploadDir);
  await assertDirectoryWritable(convertedDir);

  const hasPdfToImageDependency = await checkBinaryExists('pdftoppm');
  if (!hasPdfToImageDependency) {
    console.warn('Warning: pdftoppm not found. PDF to PNG conversion will fail until poppler-utils is installed.');
  }

  await connectDatabase();

  startCleanupScheduler();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((error) => {
  console.error('Fatal startup error:', error);
  process.exit(1);
});

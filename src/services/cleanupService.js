const path = require('path');
const fs = require('fs-extra');

const { env } = require('../config/env');
const { pruneExpiredTokens } = require('./linkStoreService');

async function removeOldEntries(dirPath, olderThanMs) {
  const entries = await fs.readdir(dirPath);
  const now = Date.now();
  let removedCount = 0;

  await Promise.all(
    entries.map(async (entryName) => {
      const fullPath = path.join(dirPath, entryName);
      try {
        const stats = await fs.stat(fullPath);
        if (now - stats.mtimeMs > olderThanMs) {
          await fs.remove(fullPath);
          removedCount += 1;
        }
      } catch (error) {
        console.warn(`Cleanup warning for ${fullPath}: ${error.message}`);
      }
    })
  );

  return removedCount;
}

async function runCleanup() {
  const [uploadsRemoved, convertedRemoved] = await Promise.all([
    removeOldEntries(env.paths.uploads, env.tempFileTtlMs),
    removeOldEntries(env.paths.converted, env.tempFileTtlMs)
  ]);
  pruneExpiredTokens();

  if (uploadsRemoved || convertedRemoved) {
    console.log(`Cleanup removed ${uploadsRemoved} upload file(s) and ${convertedRemoved} converted file(s).`);
  }
}

function startCleanupScheduler() {
  const intervalMs = env.cleanupIntervalMinutes * 60 * 1000;

  runCleanup().catch((error) => {
    console.warn(`Initial cleanup failed: ${error.message}`);
  });
  const timer = setInterval(() => {
    runCleanup().catch((error) => {
      console.warn(`Scheduled cleanup failed: ${error.message}`);
    });
  }, intervalMs);

  timer.unref();
}

module.exports = {
  startCleanupScheduler,
  runCleanup
};

const { v4: uuidv4 } = require('uuid');
const { env } = require('../config/env');

const store = new Map();
const MAX_TOKENS = 10000;

function shrinkIfNeeded() {
  if (store.size <= MAX_TOKENS) return;

  pruneExpiredTokens();
  if (store.size <= MAX_TOKENS) return;

  const entriesByExpiry = Array.from(store.entries()).sort((a, b) => a[1].expiresAt - b[1].expiresAt);
  const removeCount = Math.ceil(entriesByExpiry.length * 0.15);

  for (let i = 0; i < removeCount; i += 1) {
    store.delete(entriesByExpiry[i][0]);
  }
}

function createDownloadToken(filePath, downloadName) {
  shrinkIfNeeded();

  const token = uuidv4();
  store.set(token, {
    filePath,
    downloadName,
    expiresAt: Date.now() + env.tempFileTtlMs
  });
  return token;
}

function getDownloadTarget(token) {
  const entry = store.get(token);
  if (!entry) return null;

  if (entry.expiresAt < Date.now()) {
    store.delete(token);
    return null;
  }

  return entry;
}

function pruneExpiredTokens() {
  const now = Date.now();
  for (const [key, value] of store.entries()) {
    if (value.expiresAt < now) {
      store.delete(key);
    }
  }
}

function removeDownloadToken(token) {
  store.delete(token);
}

module.exports = {
  createDownloadToken,
  getDownloadTarget,
  pruneExpiredTokens,
  removeDownloadToken
};

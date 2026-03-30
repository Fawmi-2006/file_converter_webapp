const mongoose = require('mongoose');
const { env } = require('../config/env');

async function connectDatabase() {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000
  });
  console.log('MongoDB connected');
}

module.exports = { connectDatabase };

const mongoose = require('mongoose');

module.exports = mongoose.model('AiSetting', new mongoose.Schema({
  feature: { type: String, required: true, unique: true },
  provider: { type: String, required: true },
  modelId: { type: String, required: true },
  fallbackProvider: String,
  fallbackModelId: String,
}, { timestamps: true }));
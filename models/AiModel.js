const mongoose = require('mongoose');

const aiModelSchema = new mongoose.Schema({
  provider: { type: String, enum: ['openai', 'nvidia', 'openrouter'], required: true },
  modelId: { type: String, required: true },
  name: String,
  contextLength: { type: Number, default: 0 },
  isFree: { type: Boolean, default: false },
  tags: [String], // fast, long_context, reasoning
}, { timestamps: true });

aiModelSchema.index({ provider: 1, modelId: 1 }, { unique: true });
module.exports = mongoose.model('AiModel', aiModelSchema);
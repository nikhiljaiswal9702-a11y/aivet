const FEATURES = {
  chatbot: {
    label: 'Chatbot',
    needs: ['fast'],
    system: 'You are a helpful, friendly assistant. Answer clearly and keep replies short unless the user asks for detail.',
  },
};

// Decide which tags a model deserves, from its id and context length
const SKIP = /embed|rerank|guard|safety|whisper|tts|stt|image|diffusion|clip|parse|moderation|audio|vision|ocr/i;

function tagModel(m) {
  if (SKIP.test(m.modelId)) return [];
  const id = m.modelId.toLowerCase();
  const tags = [];
  if (/(^|[-_/])(1b|3b|7b|8b|9b|mini|flash|small|nano|lite|haiku|instant)/.test(id)) tags.push('fast');
  if (m.contextLength >= 100000 || /70b|405b|120b|large|gpt-4o|gpt-4\.1|sonnet|gemini|pro/.test(id)) tags.push('long_context');
  if (/r1|reason|o1|o3|o4|qwq|think|70b|405b|deepseek|nemotron|gpt-4o|gpt-5/.test(id)) tags.push('reasoning');
  return tags;
}

module.exports = { FEATURES, tagModel };
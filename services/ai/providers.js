const OpenAI = require('openai');

const CONFIG = {
  openai:     { baseURL: 'https://api.openai.com/v1',          keyEnv: 'OPENAI_API_KEY' },
  nvidia:     { baseURL: 'https://integrate.api.nvidia.com/v1', keyEnv: 'NVIDIA_API_KEY' },
  openrouter: { baseURL: 'https://openrouter.ai/api/v1',        keyEnv: 'OPENROUTER_API_KEY' },
};

const getKey = (p) => {
  if (!CONFIG[p]) throw new Error(`Unknown provider: ${p}`);
  const key = process.env[CONFIG[p].keyEnv];
  if (!key) throw new Error(`${p}: API key missing in .env`);
  return key;
};

const client = (p) => new OpenAI({
  apiKey: getKey(p),
  baseURL: CONFIG[p].baseURL,
  timeout: 60000,
  defaultHeaders: p === 'openrouter'
    ? { 'HTTP-Referer': 'http://localhost:5000', 'X-Title': 'AI Vet Platform' }
    : undefined,
});

async function listModels(p) {
  const res = await fetch(`${CONFIG[p].baseURL}/models`, {
    headers: { Authorization: `Bearer ${getKey(p)}` },
  });
  if (!res.ok) throw new Error(`${p}: model list failed (${res.status})`);
  const json = await res.json();
  return (json.data || []).map((m) => ({
    provider: p,
    modelId: m.id,
    name: m.name || m.id,
    contextLength: m.context_length || 0,
    isFree: p === 'openrouter' && m.id.endsWith(':free'),
  }));
}

async function chat(p, model, messages, opts = {}) {
  const r = await client(p).chat.completions.create({
    model, messages,
    temperature: opts.temperature ?? 0.3,
    max_tokens: opts.maxTokens ?? 1500,
  });
  return r.choices[0].message.content;
}

module.exports = { PROVIDERS: Object.keys(CONFIG), listModels, chat };
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();

const provider = process.argv[2] || 'nvidia';
const CFG = {
  nvidia:     { url: 'https://integrate.api.nvidia.com/v1', key: process.env.NVIDIA_API_KEY },
  openrouter: { url: 'https://openrouter.ai/api/v1',        key: process.env.OPENROUTER_API_KEY },
};
const { url, key } = CFG[provider];

async function candidates() {
  if (provider === 'nvidia') return [
    'google/gemma-3-12b-it', 'google/gemma-3-4b-it', 'z-ai/glm-5.3-flash',
    'minimaxai/minimax-m3.1-flash', 'qwen/qwen4-35b-a3b',
    'nvidia/nemotron-3.5-lightning-30b-a3b', 'nvidia/nemotron-3.5-bolt-e4b',
    'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', 'nvidia/nemotron-3-ultra-550b-a55b',
    'moonshotai/kimi-k3.1-pro', 'stepfun-ai/step-5-preview',
    'thinkingmachines/inkling-2-mini', 'thinkingmachines/inkling-2-small',
  ];
  const r = await fetch(url + '/models', { headers: { Authorization: 'Bearer ' + key } });
  const j = await r.json();
  return j.data.map((m) => m.id).filter((id) => id.endsWith(':free')).slice(0, 12);
}

(async () => {
  for (const model of await candidates()) {
    const t = Date.now();
    try {
      const r = await fetch(url + '/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Say hi' }], max_tokens: 30 }),
        signal: AbortSignal.timeout(30000),
      });
      const secs = ((Date.now() - t) / 1000).toFixed(1);
      console.log(r.ok ? `OK    ${secs}s  ${model}` : `FAIL  ${r.status}  ${model}`);
    } catch (e) {
      console.log(`FAIL  ${e.name}  ${model}`);
    }
  }
})();
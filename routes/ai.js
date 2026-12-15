
const router = require('express').Router();
const { protect, allow } = require('../middleware/auth');
const { PROVIDERS, listModels, chat } = require('../services/ai/providers');
const { FEATURES, tagModel } = require('../services/ai/features');
const { runAI } = require('../services/ai');
const AiModel = require('../models/AiModel');
const AiSetting = require('../models/AiSetting');

router.use(protect, allow('admin'));

// 1. Refresh models from all providers
router.post('/models/refresh', async (req, res) => {
  const summary = {};
  for (const p of PROVIDERS) {
    try {
      const models = await listModels(p);
      const ops = models.map((m) => ({
        updateOne: {
          filter: { provider: m.provider, modelId: m.modelId },
          update: { $set: { ...m, tags: tagModel(m) } },
          upsert: true,
        },
      }));
      if (ops.length) await AiModel.bulkWrite(ops);
      summary[p] = { ok: true, count: models.length };
    } catch (e) {
      summary[p] = { ok: false, error: e.message };
    }
  }
  res.json(summary);
});

// 2. List saved models (optional ?provider=nvidia&search=llama&tag=fast)
router.get('/models', async (req, res) => {
  const q = {};
  if (req.query.provider) q.provider = req.query.provider;
  if (req.query.tag) q.tags = req.query.tag;
  if (req.query.search) q.modelId = new RegExp(req.query.search, 'i');
  res.json(await AiModel.find(q).sort({ provider: 1, modelId: 1 }).limit(500));
});

// 3. Features and their current selection
router.get('/features', async (req, res) => {
  const settings = await AiSetting.find();
  res.json(Object.entries(FEATURES).map(([key, f]) => ({
    key, label: f.label, needs: f.needs,
    selected: settings.find((s) => s.feature === key) || null,
  })));
});

// 4. Suggested models for a feature
router.get('/suggestions/:feature', async (req, res) => {
  const f = FEATURES[req.params.feature];
  if (!f) return res.status(404).json({ error: 'Unknown feature' });

  const q = { tags: { $in: f.needs }, modelId: { $not: /^~/ } };
  if (req.query.provider) q.provider = req.query.provider;
  const models = await AiModel.find(q).limit(1000);

  const scored = models.map((m) => ({
    m, score: f.needs.filter((n) => m.tags.includes(n)).length,
  }));
  scored.sort((a, b) => (b.score - a.score) || (b.m.isFree - a.m.isFree) || a.m.modelId.localeCompare(b.m.modelId));

  const count = {};
  const suggested = [];
  for (const { m } of scored) {
    count[m.provider] = (count[m.provider] || 0) + 1;
    if (count[m.provider] <= 8) suggested.push(m);
  }
  res.json({ feature: req.params.feature, needs: f.needs, suggested });
});

// 5. Save the selected model for a feature
router.put('/settings/:feature', async (req, res) => {
  if (!FEATURES[req.params.feature]) return res.status(404).json({ error: 'Unknown feature' });
  const { provider, modelId, fallbackProvider, fallbackModelId } = req.body;
  if (!provider || !modelId) return res.status(400).json({ error: 'provider and modelId required' });
  const s = await AiSetting.findOneAndUpdate(
    { feature: req.params.feature },
    { provider, modelId, fallbackProvider, fallbackModelId },
    { upsert: true, new: true }
  );
  res.json(s);
});

// 6. Test a feature with a prompt
router.post('/test', async (req, res) => {
  try {
    const { feature, prompt } = req.body;
    res.json(await runAI(feature, prompt));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

router.post('/models/verify', async (req, res) => {
  const { provider, modelId } = req.body;
  if (!provider || !modelId) return res.status(400).json({ error: 'provider and modelId required' });
  const t = Date.now();
  try {
    await chat(provider, modelId, [{ role: 'user', content: 'Say hi' }], { maxTokens: 30 });
    res.json({ ok: true, ms: Date.now() - t });
  } catch (e) {
    res.json({ ok: false, error: e.message.slice(0, 200) });
  }
});

module.exports = router;
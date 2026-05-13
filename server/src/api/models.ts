import { Router } from 'express';
import { fetchModels } from '../ai/lmstudio.js';

export const modelsRouter = Router();

modelsRouter.get('/', async (req, res) => {
  try {
    const models = await fetchModels();
    res.json({ ok: true, data: models });
  } catch (err: any) {
    res.status(503).json({
      ok: false,
      error: err.message || 'Failed to connect to LM Studio models endpoint',
      data: [],
    });
  }
});

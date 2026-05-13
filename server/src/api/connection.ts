import { Router } from 'express';
import { testConnection } from '../ai/lmstudio.js';

export const connectionRouter = Router();

connectionRouter.post('/test', async (req, res) => {
  const { baseUrl, apiKey } = req.body || {};
  const config = {
    baseUrl: baseUrl || process.env.LM_STUDIO_URL || 'http://localhost:1234',
    apiKey: apiKey || process.env.LM_STUDIO_API_KEY || 'lm-studio',
  };

  const result = await testConnection(config);
  res.json(result);
});

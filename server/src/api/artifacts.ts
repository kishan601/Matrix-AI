import { Router } from 'express';
import {
  listArtifacts,
  getArtifact,
  createArtifact,
  deleteArtifact,
} from '../storage/artifacts.js';

export const artifactsRouter = Router();

artifactsRouter.get('/', async (req, res) => {
  try {
    const list = await listArtifacts();
    res.json({ ok: true, data: list });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

artifactsRouter.get('/:id', async (req, res) => {
  try {
    const artifact = await getArtifact(req.params.id);
    if (!artifact) {
      return res.status(404).json({ ok: false, error: 'Artifact not found' });
    }
    res.json({ ok: true, data: artifact });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

artifactsRouter.post('/', async (req, res) => {
  try {
    const { title, type, content, conversationId, userId } = req.body;
    if (!title || !content) {
      return res.status(400).json({ ok: false, error: 'Title and content are required' });
    }
    const artifact = await createArtifact(title, type || 'code', content, conversationId, userId);
    res.json({ ok: true, data: artifact });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

artifactsRouter.delete('/:id', async (req, res) => {
  try {
    await deleteArtifact(req.params.id);
    res.json({ ok: true, message: 'Artifact deleted' });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

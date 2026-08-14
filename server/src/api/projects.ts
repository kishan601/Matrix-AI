import { Router } from 'express';
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} from '../storage/projects.js';

export const projectsRouter = Router();

projectsRouter.get('/', async (req, res) => {
  try {
    const list = await listProjects();
    res.json({ ok: true, data: list });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

projectsRouter.get('/:id', async (req, res) => {
  try {
    const proj = await getProject(req.params.id);
    if (!proj) {
      return res.status(404).json({ ok: false, error: 'Project not found' });
    }
    res.json({ ok: true, data: proj });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

projectsRouter.post('/', async (req, res) => {
  try {
    const { name, description, instructions, userId } = req.body;
    if (!name) {
      return res.status(400).json({ ok: false, error: 'Project name is required' });
    }
    const proj = await createProject(name, description, instructions, userId);
    res.json({ ok: true, data: proj });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

projectsRouter.patch('/:id', async (req, res) => {
  try {
    const updated = await updateProject(req.params.id, req.body);
    res.json({ ok: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

projectsRouter.delete('/:id', async (req, res) => {
  try {
    await deleteProject(req.params.id);
    res.json({ ok: true, message: 'Project deleted' });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

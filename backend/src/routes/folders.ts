[complete contents]
import express from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { FolderService } from '../services/folder.service.js';
import { CreateFolderRequest, UpdateFolderRequest } from '../types/index.js';
import { createFolderSchema, updateFolderSchema } from '../lib/zodSchemas.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const folders = await FolderService.list(req.user!.userId);
    res.json(folders);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, validate(createFolderSchema), async (req, res, next) => {
  try {
    const folder = await FolderService.create(req.user!.userId, req.body);
    res.status(201).json(folder);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAuth, validate(updateFolderSchema), async (req, res, next) => {
  try {
    const folder = await FolderService.update(req.params.id, req.user!.userId, req.body);
    res.json(folder);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await FolderService.delete(req.params.id, req.user!.userId);
    res.json({ message: 'Folder deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
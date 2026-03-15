[complete contents]
import express from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { SnippetService } from '../services/snippet.service.js';
import { CreateSnippetRequest, UpdateSnippetRequest, SearchSnippetsQuery } from '../types/index.js';
import { createSnippetSchema, updateSnippetSchema, searchSnippetsQuerySchema } from '../lib/zodSchemas.js';

const router = express.Router();

router.get('/', requireAuth, validate(searchSnippetsQuerySchema), async (req, res, next) => {
  try {
    const query = req.query as unknown as SearchSnippetsQuery;
    const result = await SnippetService.list(req.user!.userId, query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, validate(createSnippetSchema), async (req, res, next) => {
  try {
    const snippet = await SnippetService.create(req.user!.userId, req.body);
    res.status(201).json(snippet);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const snippet = await SnippetService.getById(req.params.id, req.user!.userId);
    res.json(snippet);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', requireAuth, validate(updateSnippetSchema), async (req, res, next) => {
  try {
    const snippet = await SnippetService.update(req.params.id, req.user!.userId, req.body);
    res.json(snippet);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await SnippetService.delete(req.params.id, req.user!.userId);
    res.json({ message: 'Snippet deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
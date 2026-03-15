[complete contents]
import express from 'express';
import { ShareService } from '../services/share.service.js';

const router = express.Router();

router.get('/:token', async (req, res, next) => {
  try {
    const snippet = await ShareService.getByToken(req.params.token);
    res.json(snippet);
  } catch (err) {
    next(err);
  }
});

export default router;
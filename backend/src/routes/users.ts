[complete contents]
import express from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { AuthService } from '../services/auth.service.js';
import { UpdateProfileRequest, ChangePasswordRequest } from '../types/index.js';
import { updateProfileSchema, changePasswordSchema } from '../lib/zodSchemas.js';

const router = express.Router();

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await AuthService.getUserById(req.user!.userId);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.patch('/me', requireAuth, validate(updateProfileSchema), async (req, res, next) => {
  try {
    const user = await AuthService.updateProfile(req.user!.userId, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.patch('/me/password', requireAuth, validate(changePasswordSchema), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body as ChangePasswordRequest;
    await AuthService.changePassword(req.user!.userId, currentPassword, newPassword);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
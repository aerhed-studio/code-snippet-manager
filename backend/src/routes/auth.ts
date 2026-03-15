[complete contents]
import express from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { AuthService } from '../services/auth.service.js';
import { RegisterRequest, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest } from '../types/index.js';
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../lib/zodSchemas.js';

const router = express.Router();

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { email, password, name } = req.body as RegisterRequest;
    const result = await AuthService.register({ email, password, name });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as LoginRequest;
    const result = await AuthService.login({ email, password });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email } = req.body as ForgotPasswordRequest;
    await AuthService.forgotPassword(email);
    res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', validate(resetPasswordSchema), async (req, res, next) => {
  try {
    const { token, newPassword } = req.body as ResetPasswordRequest;
    await AuthService.resetPassword(token, newPassword);
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
[complete contents]
import { prisma } from '../lib/prisma.js';
import { hashPassword, comparePassword } from '../lib/bcrypt.js';
import { signToken } from '../lib/jwt.js';
import { sendPasswordResetEmail } from '../lib/email.js';
import { generateToken } from '../lib/utils.js';
import { ERROR, RESET_TOKEN_EXPIRES_HOURS, MIN_PASSWORD_LENGTH } from '../lib/constants.js';
import { RegisterRequest, LoginRequest, ResetPasswordRequest, ChangePasswordRequest, UpdateProfileRequest } from '../types/index.js';

export class AuthService {
  static async register(data: RegisterRequest) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
      throw new Error(ERROR.ALREADY_EXISTS('User'));
    }

    if (data.password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name || null,
        passwordHash,
      },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });

    const token = signToken({ userId: user.id, email: user.email });
    return { token, user };
  }

  static async login(data: LoginRequest) {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.passwordHash) {
      throw new Error(ERROR.INVALID_CREDENTIALS);
    }

    const isValid = await comparePassword(data.password, user.passwordHash);
    if (!isValid) {
      throw new Error(ERROR.INVALID_CREDENTIALS);
    }

    const token = signToken({ userId: user.id, email: user.email });
    return { token, user };
  }

  static async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal if email exists (for security)
      return;
    }

    const resetToken = generateToken();
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRES_HOURS * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiresAt: expiresAt,
      },
    });

    await sendPasswordResetEmail(user.email, resetToken);
  }

  static async resetPassword(token: string, newPassword: string) {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const user = await prisma.user.findUnique({ where: { resetToken: token } });
    if (!user || !user.resetTokenExpiresAt || user.resetTokenExpiresAt < new Date()) {
      throw new Error(ERROR.RESET_TOKEN_EXPIRED);
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });
  }

  static async changePassword(userId: string, currentPw: string, newPw: string) {
    if (newPw.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) {
      throw new Error(ERROR.NOT_FOUND('User'));
    }

    const isValid = await comparePassword(currentPw, user.passwordHash);
    if (!isValid) {
      throw new Error(ERROR.INVALID_CREDENTIALS);
    }

    const passwordHash = await hashPassword(newPw);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  static async updateProfile(userId: string, data: UpdateProfileRequest) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new Error(ERROR.NOT_FOUND('User'));
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });

    return updatedUser;
  }
  
  static async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });
    
    if (!user) {
      throw new Error(ERROR.NOT_FOUND('User'));
    }
    
    return user;
  }
}
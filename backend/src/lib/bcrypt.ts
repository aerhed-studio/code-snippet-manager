[complete contents]
import bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from './constants.js';
export const hashPassword = (plain: string) => bcrypt.hash(plain, BCRYPT_SALT_ROUNDS);
export const comparePassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);
[complete contents]
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler.js';
import authRouter from './routes/auth.js';
import snippetsRouter from './routes/snippets.js';
import foldersRouter from './routes/folders.js';
import usersRouter from './routes/users.js';
import shareRouter from './routes/share.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRouter);
app.use('/api/snippets', snippetsRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/users', usersRouter);
app.use('/api/share', shareRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on :${PORT}`));
export default app;
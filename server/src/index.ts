import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

const whitelist = (process.env.CORS_ORIGIN ?? '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // herramientas como curl o Postman
    if (whitelist.length === 0 || whitelist.includes(origin)) return cb(null, true);
    cb(new Error('CORS blocked: ' + origin));
  }
}));


app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use(errorHandler);

app.listen(env.port, () => console.log(`API corriendo en http://localhost:${env.port}`));

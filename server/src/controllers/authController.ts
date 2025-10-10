import { Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../validators/auth';
import { registerUser, loginUser } from '../services/auth.service';

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const user = await registerUser(name, email, password);
    res.status(201).json(user);
  } catch (e) { next(e); }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await loginUser(email, password);
    res.json(result);
  } catch (e) { next(e); }
}

import { Request, Response, NextFunction } from 'express';
import { listUsers, getUser, createUser, updateUser, deleteUser } from '../services/user.service';

export async function index(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await listUsers()); } catch (e) { next(e); }
}

export async function show(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const user = await getUser(id);
    if (!user) return res.status(404).json({ message: 'No encontrado' });
    res.json(user);
  } catch (e) { next(e); }
}

export async function store(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, role } = req.body;
    const user = await createUser(name, email, password, role);
    res.status(201).json(user);
  } catch (e) { next(e); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const user = await updateUser(id, req.body);
    res.json(user);
  } catch (e) { next(e); }
}

export async function destroy(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const user = await deleteUser(id);
    res.json(user);
  } catch (e) { next(e); }
}

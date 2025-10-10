import { prisma } from '../config/db';
import bcrypt from 'bcryptjs';

export const listUsers = () =>
  prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });

export const getUser = (id: number) =>
  prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, createdAt: true } });

export async function createUser(name: string, email: string, password: string, role = 'USER') {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { name, email, passwordHash, role },
    select: { id: true, name: true, email: true, role: true }
  });
}

export async function updateUser(id: number, data: { name?: string; email?: string; password?: string; role?: string }) {
  const dto: any = { ...data };
  if (data.password) {
    dto.passwordHash = await bcrypt.hash(data.password, 12);
    delete dto.password;
  }
  return prisma.user.update({
    where: { id },
    data: dto,
    select: { id: true, name: true, email: true, role: true }
  });
}

export const deleteUser = (id: number) =>
  prisma.user.delete({ where: { id }, select: { id: true, name: true, email: true, role: true } });

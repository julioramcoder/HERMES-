// src/services/authService.ts

import { prisma } from "@/lib/prisma";
import { comparePassword, hashPassword } from "@/lib/auth/password";
import {
  signAccessToken,
  signRefreshToken,
  refreshTokenExpiresAt,
} from "@/lib/auth/tokens";

type UserRole = "ADMIN" | "USER";

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const userExists = await prisma.user.findUnique({
    where: { email },
  });

  if (userExists) {
    return null;
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "USER",
      status: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  return user;
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return null;

  const passwordOk = await comparePassword(password, user.passwordHash);

  if (!passwordOk) return null;

  return user;
}

export async function createTokenPair(
  userId: string,
  email: string,
  role: UserRole
) {
  const accessToken = await signAccessToken({
    userId,
    email,
    role,
  });

  const refreshToken = await signRefreshToken({
    userId,
  });

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId,
      expiresAt: refreshTokenExpiresAt(),
    },
  });

  return {
    accessToken,
    refreshToken,
  };
}

export async function revokeRefreshToken(token: string) {
  try {
    await prisma.refreshToken.delete({
      where: { token },
    });
  } catch {
    // Si no existe, no hacemos nada
  }
}

export async function findValidRefreshToken(token: string) {
  const record = await prisma.refreshToken.findUnique({
    where: { token },
  });

  if (!record) return null;

  if (record.expiresAt < new Date()) {
    await prisma.refreshToken.delete({
      where: { token },
    });

    return null;
  }

  return record;
}
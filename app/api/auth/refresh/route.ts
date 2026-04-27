import { getRefreshTokenCookie, setAccessTokenCookie } from "@/lib/auth/cookies";
import { verifyRefreshToken, signAccessToken } from "@/lib/auth/tokens";
import { findValidRefreshToken } from "@/services/authService";
import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function POST() {
  const refreshToken = await getRefreshTokenCookie();

  if (!refreshToken) {
    return R.unauthorized("No hay sesión activa.");
  }

  const payload = await verifyRefreshToken(refreshToken);

  if (!payload) {
    return R.unauthorized("Refresh token inválido.");
  }

  const tokenRecord = await findValidRefreshToken(refreshToken);

  if (!tokenRecord) {
    return R.unauthorized("La sesión expiró.");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    return R.unauthorized("Usuario no encontrado.");
  }

  if (user.status !== "ACTIVE") {
    return R.forbidden("Tu cuenta no está activa.");
  }

  const newAccessToken = await signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  await setAccessTokenCookie(newAccessToken);

  return R.ok("Sesión renovada.", {
    userId: user.id,
  });
}
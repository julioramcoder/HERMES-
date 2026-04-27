import { getAccessTokenCookie } from "@/lib/auth/cookies";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function GET() {
  const token = await getAccessTokenCookie();

  if (!token) {
    return R.unauthorized("No autenticado");
  }

  const payload = await verifyAccessToken(token);

  if (!payload) {
    return R.unauthorized("Token inválido");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    return R.notFound("Usuario no encontrado");
  }

  return R.ok("Usuario actual", user);
}
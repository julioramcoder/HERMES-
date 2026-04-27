import { getRefreshTokenCookie, clearAuthCookies } from "@/lib/auth/cookies";
import { revokeRefreshToken } from "@/services/authService";
import * as R from "@/lib/api-response";

export async function POST() {
  const refreshToken = await getRefreshTokenCookie();

  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }

  await clearAuthCookies();

  return R.ok("Sesión cerrada correctamente.", null);
}
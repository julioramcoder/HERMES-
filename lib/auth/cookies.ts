import { cookies } from "next/headers";

const ACCESS_TOKEN_COOKIE = "access_token";
const REFRESH_TOKEN_COOKIE = "refresh_token";
const IS_PROD = process.env.NODE_ENV === "production";

// ─── Setear cookies ───────────────────────────────────────────────────────────

export async function setAccessTokenCookie(token: string) {
  const jar = await cookies();
  jar.set(ACCESS_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15, // 15 minutos en segundos
  });
}

export async function setRefreshTokenCookie(token: string) {
  const jar = await cookies();
  jar.set(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 días en segundos
  });
}

// ─── Leer cookies ─────────────────────────────────────────────────────────────

export async function getAccessTokenCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function getRefreshTokenCookie(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(REFRESH_TOKEN_COOKIE)?.value;
}

// ─── Borrar cookies (logout) ──────────────────────────────────────────────────

export async function clearAuthCookies() {
  const jar = await cookies();
  jar.delete(ACCESS_TOKEN_COOKIE);
  jar.delete(REFRESH_TOKEN_COOKIE);
}

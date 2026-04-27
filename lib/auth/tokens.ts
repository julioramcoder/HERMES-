import { SignJWT, jwtVerify } from "jose";
import type { AccessTokenPayload, RefreshTokenPayload } from "@/types/auth";

// Las claves se leen desde variables de entorno
function getAccessSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET no está definido en .env");
  return new TextEncoder().encode(secret);
}

function getRefreshSecret() {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error("JWT_REFRESH_SECRET no está definido en .env");
  return new TextEncoder().encode(secret);
}

// ─── Access Token (15 minutos) ────────────────────────────────────────────────

export async function signAccessToken(payload: AccessTokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getAccessSecret());
}

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAccessSecret());
    return payload as unknown as AccessTokenPayload;
  } catch {
    return null;
  }
}

// ─── Refresh Token (7 días) ───────────────────────────────────────────────────

export async function signRefreshToken(payload: RefreshTokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getRefreshSecret());
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getRefreshSecret());
    return payload as unknown as RefreshTokenPayload;
  } catch {
    return null;
  }
}

// Calcula la fecha de expiración del refresh token (7 días desde ahora)
export function refreshTokenExpiresAt(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date;
}

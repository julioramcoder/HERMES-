import { validateLoginBody } from "@/lib/auth/validation";
import { loginUser, createTokenPair } from "@/services/authService";
import { setAccessTokenCookie, setRefreshTokenCookie } from "@/lib/auth/cookies";
import * as R from "@/lib/api-response";

export async function POST(request: Request) {
  let json: unknown;

  try {
    json = await request.json();
  } catch {
    return R.badRequest("Cuerpo JSON inválido o vacío.");
  }

  const parsed = validateLoginBody(json);

  if (!parsed.ok) {
    return R.badRequest(parsed.message);
  }

  const { email, password } = parsed.value;

  const user = await loginUser(email, password);

  if (!user) {
    return R.unauthorized("Correo o contraseña incorrectos.");
  }

  if (user.status !== "ACTIVE") {
    return R.forbidden("Tu cuenta no está activa.");
  }

  const { accessToken, refreshToken } = await createTokenPair(
    user.id,
    user.email,
    user.role
  );

  await setAccessTokenCookie(accessToken);
  await setRefreshTokenCookie(refreshToken);

  return R.ok("Bienvenido a Hermes.", {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  });
}
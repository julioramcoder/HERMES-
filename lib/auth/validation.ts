// src/lib/auth/validation.ts

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

// ─────────────────────────
// TYPES
// ─────────────────────────

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

// ─────────────────────────
// LOGIN
// ─────────────────────────

export function validateLoginBody(
  data: unknown
): { ok: true; value: LoginInput } | { ok: false; message: string } {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, message: "Cuerpo inválido" };
  }

  const body = data as Record<string, unknown>;

  const email = String(body.email ?? "").trim();
  if (!email) {
    return { ok: false, message: "El email es obligatorio" };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, message: "Email inválido" };
  }

  const password = String(body.password ?? "");
  if (!password) {
    return { ok: false, message: "La contraseña es obligatoria" };
  }

  return { ok: true, value: { email, password } };
}

// ─────────────────────────
// REGISTER
// ─────────────────────────

export function validateRegisterBody(
  data: unknown
): { ok: true; value: RegisterInput } | { ok: false; message: string } {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, message: "Cuerpo inválido" };
  }

  const body = data as Record<string, unknown>;

  const name = String(body.name ?? "").trim();
  if (!name) {
    return { ok: false, message: "El nombre es obligatorio" };
  }

  if (name.length > 100) {
    return { ok: false, message: "Nombre demasiado largo" };
  }

  const email = String(body.email ?? "").trim();
  if (!email) {
    return { ok: false, message: "El email es obligatorio" };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, message: "Email inválido" };
  }

  const password = String(body.password ?? "");
  if (!password) {
    return { ok: false, message: "La contraseña es obligatoria" };
  }

  if (password.length < MIN_PASSWORD) {
    return {
      ok: false,
      message: "La contraseña debe tener al menos 8 caracteres",
    };
  }

  return {
    ok: true,
    value: { name, email, password },
  };
}
// src/lib/api-response.ts

import { NextResponse } from "next/server";

// ─────────────────────────
// SUCCESS
// ─────────────────────────
export function ok<T>(message: string, data: T, status = 200) {
  return NextResponse.json(
    { success: true, message, data },
    { status }
  );
}

export function created<T>(message: string, data: T) {
  return NextResponse.json(
    { success: true, message, data },
    { status: 201 }
  );
}

// ─────────────────────────
// ERRORS
// ─────────────────────────
export function badRequest(message: string, errors?: any) {
  return NextResponse.json(
    { success: false, message, errors },
    { status: 400 }
  );
}

export function unauthorized(message = "No autenticado") {
  return NextResponse.json(
    { success: false, message },
    { status: 401 }
  );
}

export function forbidden(message = "No tienes permisos") {
  return NextResponse.json(
    { success: false, message },
    { status: 403 }
  );
}

export function notFound(message = "Recurso no encontrado") {
  return NextResponse.json(
    { success: false, message },
    { status: 404 }
  );
}

export function conflict(message = "Conflicto de datos") {
  return NextResponse.json(
    { success: false, message },
    { status: 409 }
  );
}

export function serverError(message = "Error interno del servidor") {
  return NextResponse.json(
    { success: false, message },
    { status: 500 }
  );
}
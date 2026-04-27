// src/app/api/auth/register/route.ts

import { prisma } from "@/lib/prisma";
import { created, badRequest, conflict, serverError } from "@/lib/api-response";
import { validateRegisterBody } from "@/lib/auth/validation";
import { hashPassword } from "@/lib/auth/password";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const validation = validateRegisterBody(body);

    if (!validation.ok) {
      return badRequest(validation.message);
    }

    const { name, email, password } = validation.value;

    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return conflict("Ya existe un usuario con este correo");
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

    return created("Usuario registrado correctamente", user);
  } catch (error) {
    console.error("REGISTER_ERROR", error);
    return serverError("Error al registrar usuario");
  }
}
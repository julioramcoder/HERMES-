import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function GET() {
  try {
    const evaluations = await prisma.evaluation.findMany({
      where: {
        status: "ACTIVE", //importante: solo activas
      },
      include: {
        process: true,
      },
      orderBy: {
        process: {
          order: "asc", // orden lógico 1 → 4
        },
      },
    });

    return R.ok("Evaluaciones obtenidas correctamente.", evaluations);
  } catch (error) {
    console.error("GET_EVALUATIONS_ERROR:", error);
    return R.serverError("Error al obtener evaluaciones.");
  }
}
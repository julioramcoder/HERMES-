import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const evaluation = await prisma.evaluation.findUnique({
      where: {
        id,
      },
      include: {
        process: true,
        questions: {
          orderBy: {
            order: "asc",
          },
          include: {
            options: true,
          },
        },
      },
    });

    if (!evaluation) {
      return R.notFound("Evaluación no encontrada.");
    }

    return R.ok("Evaluación obtenida correctamente.", evaluation);
  } catch (error) {
    console.error("GET_EVALUATION_BY_ID_ERROR:", error);
    return R.serverError("Error al obtener evaluación.");
  }
}
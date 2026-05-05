import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function POST(req: Request) {
  try {
    const { title, description, processId } = await req.json();

    if (!title || !processId) {
      return R.badRequest("Título y proceso son obligatorios.");
    }

    const existingEvaluation = await prisma.evaluation.findUnique({
      where: {
        processId,
      },
    });

    if (existingEvaluation) {
      return R.badRequest("Ese proceso ya tiene una evaluación creada.");
    }

    const evaluation = await prisma.evaluation.create({
      data: {
        title,
        description,
        processId,
        status: "ACTIVE",
      },
      include: {
        process: true,
      },
    });

    return R.ok("Evaluación creada correctamente.", evaluation);
  } catch (error) {
    console.error("CREATE_EVALUATION_ERROR:", error);
    return R.serverError("Error al crear evaluación.");
  }
}
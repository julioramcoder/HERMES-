import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function GET() {
  try {
    const results = await prisma.evaluationResponse.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        evaluation: {
          include: {
            process: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return R.ok("Resultados globales obtenidos.", results);
  } catch (error) {
    console.error("GET_ADMIN_RESULTS_ERROR:", error);
    return R.serverError("Error al obtener resultados globales.");
  }
}
import { prisma } from "@/lib/prisma";
import * as R from "@/lib/api-response";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { answers, userId } = await req.json();

    if (!userId) {
      return R.badRequest("Usuario requerido.");
    }

    const previousResponse = await prisma.evaluationResponse.findFirst({
      where: {
        userId,
        evaluationId: id,
      },
    });

    if (previousResponse) {
      return R.badRequest("Ya respondiste esta evaluación.");
    }

    const evaluation = await prisma.evaluation.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    if (!evaluation) {
      return R.notFound("Evaluación no encontrada.");
    }

    let score = 0;
    let maxScore = 0;

    const answersToCreate = evaluation.questions.map((question) => {
      maxScore += question.points;

      const selectedOptionId = answers[question.id];

      const selectedOption = question.options.find(
        (option) => option.id === selectedOptionId
      );

      const isCorrect = selectedOption?.isCorrect ?? false;
      const pointsEarned = isCorrect ? question.points : 0;

      score += pointsEarned;

      return {
        questionId: question.id,
        optionId: selectedOptionId,
        isCorrect,
        pointsEarned,
      };
    });

    const result = score >= maxScore * 0.7 ? "APROBADO" : "NO_APROBADO";

    const response = await prisma.evaluationResponse.create({
      data: {
        userId,
        evaluationId: id,
        score,
        maxScore,
        result,
        submittedAt: new Date(),
        answers: {
          create: answersToCreate,
        },
      },
    });

    return R.ok("Evaluación enviada correctamente.", {
      id: response.id,
      score,
      maxScore,
      result,
    });
  } catch (error) {
    console.error("SUBMIT_EVALUATION_ERROR:", error);
    return R.serverError("Error al enviar evaluación.");
  }
}
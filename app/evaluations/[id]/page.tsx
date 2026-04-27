"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

type Option = {
  id: string;
  text: string;
};

type Question = {
  id: string;
  text: string;
  order: number;
  options: Option[];
};

type Evaluation = {
  id: string;
  title: string;
  process: {
    name: string;
    order: number;
  };
  questions: Question[];
};

type Result = {
  score: number;
  maxScore: number;
  result: string;
};

export default function EvaluationPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const id = params.id as string;

  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvaluation() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/evaluations/${id}`);
        const json = await res.json();

        if (!res.ok) {
          setError(json.message ?? "Error al cargar evaluación.");
          return;
        }

        setEvaluation(json.data);
      } catch (error) {
        console.error(error);
        setError("Error inesperado al cargar la evaluación.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadEvaluation();
    }
  }, [id]);

  async function handleSubmit() {
    if (!evaluation) return;

    if (!user?.id) {
      alert("Debes iniciar sesión para enviar la evaluación.");
      return;
    }

    const totalQuestions = evaluation.questions.length;
    const answeredQuestions = Object.keys(answers).length;

    if (answeredQuestions < totalQuestions) {
      alert(`Te faltan ${totalQuestions - answeredQuestions} pregunta(s).`);
      return;
    }

    try {
      setSubmitting(true);

      const res = await fetch(`/api/evaluations/${id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          answers,
          userId: user.id,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        alert(json.message ?? "Error al enviar evaluación.");
        return;
      }

      setResult(json.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(error);
      alert("Error inesperado al enviar evaluación.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-slate-400">Cargando evaluación...</p>
      </main>
    );
  }

  if (error || !evaluation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6 text-center">
          <p className="font-semibold text-red-400">
            {error || "No se pudo cargar la evaluación."}
          </p>

          <button
            onClick={() => router.push("/dashboard")}
            className="mt-4 rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-300"
          >
            Volver al dashboard
          </button>
        </div>
      </main>
    );
  }

  const totalQuestions = evaluation.questions.length;
  const answeredQuestions = Object.keys(answers).length;
  const progress =
    totalQuestions === 0 ? 0 : Math.round((answeredQuestions / totalQuestions) * 100);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-5 text-sm text-slate-400 hover:text-amber-400"
        >
          ← Volver al dashboard
        </button>

        <header className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow">
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-400">
            Evaluación Hermes
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-100">
            {evaluation.title}
          </h1>

          <p className="mt-2 text-slate-400">
            Proceso {evaluation.process.order}: {evaluation.process.name}
          </p>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm text-slate-400">
              <span>Progreso</span>
              <span>
                {answeredQuestions} / {totalQuestions}
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-800">
              <div
                className="h-2 rounded-full bg-amber-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </header>

        {result && (
          <section className="mb-6 rounded-2xl border border-amber-400 bg-amber-400/10 p-6 text-center">
            <p className="text-sm text-slate-300">Resultado obtenido</p>

            <p className="mt-2 text-4xl font-bold text-amber-400">
              {result.score} / {result.maxScore}
            </p>

            <p className="mt-2 text-lg font-semibold text-slate-100">
              {result.result}
            </p>

            <button
              onClick={() => router.push("/dashboard")}
              className="mt-5 rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950 hover:bg-amber-300"
            >
              Ver mis resultados
            </button>
          </section>
        )}

        <section className="space-y-4">
          {evaluation.questions.map((question) => (
            <article
              key={question.id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow"
            >
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 font-bold text-slate-950">
                  {question.order}
                </div>

                <div className="w-full">
                  <h2 className="font-semibold text-slate-100">
                    {question.text}
                  </h2>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {question.options.map((option) => {
                      const selected = answers[question.id] === option.id;

                      return (
                        <label
                          key={option.id}
                          className={`cursor-pointer rounded-xl border p-4 transition ${
                            selected
                              ? "border-amber-400 bg-amber-400/10"
                              : "border-slate-700 bg-slate-950 hover:border-slate-500"
                          }`}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            value={option.id}
                            checked={(answers[question.id] ?? "") === option.id}
                            disabled={Boolean(result)}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [question.id]: option.id,
                              }))
                            }
                            className="mr-2"
                          />

                          <span>{option.text}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {!result && (
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-lg bg-amber-400 px-5 py-2 font-semibold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Enviando..." : "Enviar evaluación"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
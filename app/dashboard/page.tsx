"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { isAdmin } from "@/lib/auth/permissions";

type Evaluation = {
  id: string;
  title: string;
  processId?: string;
  process: {
    id?: string;
    name: string;
    order: number;
  };
};

type Result = {
  id: string;
  evaluationId: string;
  score: number;
  maxScore: number;
  result: string | null;
  submittedAt: string | null;
  evaluation: {
    id: string;
    title: string;
    process: {
      name: string;
      order: number;
    };
  };
};

function getEvaluationsFromResponse(json: any): Evaluation[] {
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.data?.items)) return json.data.items;
  return [];
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <p>Cargando Hermes...</p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-8 text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-amber-400">Hermes</h1>
          <p className="mt-1 text-sm text-slate-400">
            Bienvenido, {user.name}
          </p>
        </div>

        <Button onClick={handleLogout}>Cerrar sesión</Button>
      </header>

      <section className="mx-auto mt-8 max-w-6xl">
        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Rol actual</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-100">
            {user.role}
          </h2>
        </div>

        {isAdmin(user) ? <AdminDashboard /> : <UserDashboard userId={user.id} />}
      </section>
    </main>
  );
}

function AdminDashboard() {
  const [results, setResults] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  const [title, setTitle] = useState("");
  const [processId, setProcessId] = useState("");

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    try {
      const [resultsRes, evaluationsRes] = await Promise.all([
        fetch("/api/admin/results"),
        fetch("/api/evaluations"),
      ]);

      const resultsJson = await resultsRes.json();
      const evaluationsJson = await evaluationsRes.json();

      if (resultsRes.ok) setResults(resultsJson.data ?? []);

      if (evaluationsRes.ok) {
        setEvaluations(getEvaluationsFromResponse(evaluationsJson));
      }
    } catch (error) {
      console.error("Error cargando admin:", error);
    } finally {
      setLoadingAdmin(false);
    }
  }

  async function handleCreateEvaluation() {
    if (!title.trim() || !processId.trim()) {
      alert("Debes escribir título y processId.");
      return;
    }

    try {
      const res = await fetch("/api/admin/evaluations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          processId,
        }),
      });

      const json = await res.json();

      if (res.ok) {
        alert("Evaluación creada correctamente.");
        setTitle("");
        setProcessId("");
        loadAdminData();
      } else {
        alert(json.message ?? "Error al crear evaluación.");
      }
    } catch (error) {
      console.error(error);
      alert("Error al crear evaluación.");
    }
  }

  async function handleEditEvaluation(evaluation: Evaluation) {
    const newTitle = prompt("Nuevo título:", evaluation.title);
    if (!newTitle) return;

    try {
      const res = await fetch(`/api/admin/evaluations/${evaluation.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle,
          status: "ACTIVE",
        }),
      });

      const json = await res.json();

      if (res.ok) {
        alert("Evaluación actualizada.");
        loadAdminData();
      } else {
        alert(json.message ?? "Error al actualizar evaluación.");
      }
    } catch (error) {
      console.error(error);
      alert("Error al actualizar evaluación.");
    }
  }

  async function handleDeleteEvaluation(evaluationId: string) {
    const confirmDelete = confirm("¿Seguro que quieres eliminar esta evaluación?");
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/admin/evaluations/${evaluationId}`, {
        method: "DELETE",
      });

      const json = await res.json();

      if (res.ok) {
        alert("Evaluación eliminada.");
        loadAdminData();
      } else {
        alert(json.message ?? "Error al eliminar evaluación.");
      }
    } catch (error) {
      console.error(error);
      alert("Error al eliminar evaluación.");
    }
  }

  const totalResponses = results.length;

  const average =
    results.length === 0
      ? 0
      : Math.round(
          results.reduce((acc, item) => {
            return acc + (item.score / item.maxScore) * 100;
          }, 0) / results.length
        );

  const approved = results.filter((item) => item.result === "APROBADO").length;
  const failed = results.filter((item) => item.result === "NO_APROBADO").length;

  if (loadingAdmin) {
    return <p className="text-slate-400">Cargando panel admin...</p>;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 text-xl font-bold text-amber-400">
          Crear evaluación
        </h2>

        <p className="mb-4 text-sm text-slate-400">
          Nota: cada proceso solo puede tener una evaluación.
        </p>

        <input
          placeholder="Título de la evaluación"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
        />

        <input
          placeholder="Process ID real"
          value={processId}
          onChange={(e) => setProcessId(e.target.value)}
          className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none"
        />

        <Button onClick={handleCreateEvaluation}>Crear evaluación</Button>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-amber-400">
          Evaluaciones actuales
        </h2>

        {evaluations.length === 0 ? (
          <p className="text-slate-400">No hay evaluaciones activas.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {evaluations.map((evaluation) => (
              <div
                key={evaluation.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow"
              >
                <p className="text-sm text-slate-500">
                  Proceso {evaluation.process.order}
                </p>

                <h3 className="mt-1 text-lg font-semibold text-amber-400">
                  {evaluation.process.name}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {evaluation.title}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  processId: {evaluation.processId}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleEditEvaluation(evaluation)}
                    className="rounded bg-blue-500 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-400"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => handleDeleteEvaluation(evaluation.id)}
                    className="rounded bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-400"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <DashboardCard
          title="Respuestas"
          description={`${totalResponses} evaluaciones respondidas`}
        />
        <DashboardCard title="Promedio global" description={`${average}%`} />
        <DashboardCard
          title="Aprobados"
          description={`${approved} usuarios aprobaron`}
        />
        <DashboardCard
          title="No aprobados"
          description={`${failed} usuarios no aprobaron`}
        />
      </div>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-amber-400">
          Resultados globales
        </h2>

        {results.length === 0 ? (
          <p className="text-slate-400">Aún no hay resultados registrados.</p>
        ) : (
          <div className="space-y-3">
            {results.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-100">
                      {item.user.name}
                    </p>
                    <p className="text-sm text-slate-400">
                      {item.user.email}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">
                      {item.evaluation.process.name}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-amber-400">
                      {item.score} / {item.maxScore}
                    </p>
                    <p className="text-sm text-slate-400">{item.result}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function UserDashboard({ userId }: { userId: string }) {
  const router = useRouter();

  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [evaluationsRes, resultsRes] = await Promise.all([
          fetch("/api/evaluations"),
          fetch(`/api/results?userId=${userId}`),
        ]);

        const evaluationsJson = await evaluationsRes.json();
        const resultsJson = await resultsRes.json();

        if (evaluationsRes.ok) {
          setEvaluations(getEvaluationsFromResponse(evaluationsJson));
        }

        if (resultsRes.ok) {
          setResults(resultsJson.data ?? []);
        }
      } catch (error) {
        console.error("Error cargando dashboard:", error);
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, [userId]);

  const average =
    results.length === 0
      ? 0
      : Math.round(
          results.reduce((acc, item) => {
            return acc + (item.score / item.maxScore) * 100;
          }, 0) / results.length
        );

  const completedAll = results.length === 4;

  const answeredEvaluationIds = new Set(
    results.map((item) => item.evaluationId)
  );

  if (loadingData) {
    return <p className="text-slate-400">Cargando información...</p>;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-sm text-slate-400">Promedio general</p>
        <h2 className="mt-1 text-3xl font-bold text-amber-400">{average}%</h2>
        <p className="mt-1 text-sm text-slate-500">
          Basado en {results.length} evaluación(es) respondida(s)
        </p>
      </section>

      {completedAll && (
        <div className="rounded-xl bg-amber-400/10 p-4 text-center">
          <p className="text-sm text-slate-400">Resultado final Hermes</p>
          <p className="mt-2 text-2xl font-bold text-amber-400">{average}%</p>
          <p className="mt-2 font-semibold">
            {average >= 70 ? "APROBADO" : "NO APROBADO"}
          </p>
        </div>
      )}

      <section>
        <h2 className="mb-4 text-2xl font-bold text-amber-400">
          Mis evaluaciones
        </h2>

        {evaluations.length === 0 ? (
          <p className="text-slate-400">
            No hay evaluaciones disponibles.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {evaluations.map((evaluation) => {
              const alreadyAnswered = answeredEvaluationIds.has(evaluation.id);

              return (
                <div
                  key={evaluation.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow"
                >
                  <p className="text-sm text-slate-500">
                    Proceso {evaluation.process.order}
                  </p>

                  <h3 className="mt-1 text-lg font-semibold text-amber-400">
                    {evaluation.process.name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {evaluation.title}
                  </p>

                  {alreadyAnswered ? (
                    <p className="mt-4 rounded-lg bg-emerald-400/10 px-3 py-2 text-sm font-semibold text-emerald-400">
                      Ya respondida
                    </p>
                  ) : (
                    <Button
                      className="mt-4"
                      onClick={() => router.push(`/evaluations/${evaluation.id}`)}
                    >
                      Iniciar evaluación
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold text-amber-400">
          Mis resultados
        </h2>

        {results.length === 0 ? (
          <p className="text-slate-400">Aún no tienes resultados.</p>
        ) : (
          <div className="space-y-3">
            {results.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-100">
                      {item.evaluation.process.name}
                    </p>
                    <p className="text-sm text-slate-400">
                      {item.evaluation.title}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-amber-400">
                      {item.score} / {item.maxScore}
                    </p>
                    <p className="text-sm text-slate-400">{item.result}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function DashboardCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow">
      <h3 className="text-lg font-semibold text-amber-400">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
}
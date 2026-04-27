import Link from "next/link";


export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
      <section className="w-full max-w-3xl text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-amber-400/40 bg-amber-400/10 text-4xl">
          ⚡
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-amber-400">
          Hermes
        </h1>

        <p className="mt-4 text-lg text-slate-300">
          Sistema de evaluaciones rápidas, seguras y organizadas.
        </p>

        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-500">
          Regístrate, ingresa al dashboard, responde evaluaciones y descarga tus
          resultados en PDF.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/register"
            className="rounded-lg bg-amber-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Crear cuenta
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-400"
          >
            Iniciar sesión
          </Link>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-left shadow-xl">
          <h2 className="text-lg font-semibold text-slate-100">
            ¿Qué puedes hacer en Hermes?
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-2xl">📝</p>
              <h3 className="mt-2 font-semibold text-amber-400">
                Evaluaciones
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Responde preguntas y envía tus resultados.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-2xl">📊</p>
              <h3 className="mt-2 font-semibold text-amber-400">
                Puntaje
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                El sistema calcula tu resultado automáticamente.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-2xl">📄</p>
              <h3 className="mt-2 font-semibold text-amber-400">
                Reporte PDF
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Descarga tu reporte final cuando termines.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
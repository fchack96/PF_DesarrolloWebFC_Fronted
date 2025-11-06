// src/director/dashboard/dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { listarEstudiantes } from "../../services/estudianteService";
import { listarGrados } from "../../services/gradoService";
import { listarMaestros } from "../../services/maestroService";
import { listarMaterias } from "../../services/materiaService";

/* ===== UI ===== */
function StatCardDual({
  title,
  leftLabel = "ACTIVOS",
  leftValue = 0,
  rightLabel = "INACTIVOS", // ← mayúsculas
  rightValue = 0,
}) {
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm
                 transform-gpu transition-all duration-200 ease-out
                 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-md"
    >
      {/* burbuja decorativa */}
      <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-indigo-200 to-cyan-200 opacity-30" />

      {/* título centrado */}
      <div className="mb-2 text-center text-[11px] font-semibold tracking-[0.15em] text-slate-600 uppercase">
        {title}
      </div>

      {/* dos columnas: activos / inactivos */}
      <div className="grid grid-cols-2 gap-4">
        {/* Activos */}
        <div>
          <div className="text-xs font-semibold uppercase text-green-600">{leftLabel}</div>
          <div className="mt-1 text-4xl font-extrabold text-black leading-none">{leftValue}</div>
        </div>

        {/* Inactivos */}
        <div className="text-right">
          <div className="text-xs font-semibold uppercase text-red-600">{rightLabel}</div>
          <div className="mt-1 text-4xl font-extrabold text-black leading-none">{rightValue}</div>
        </div>
      </div>
    </div>
  );
}

function StatCardSimple({ title, value }) {
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur-sm
                 transform-gpu transition-all duration-200 ease-out
                 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-md"
    >
      <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-indigo-200 to-cyan-200 opacity-30" />
      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-600">{title}</div>
      <div className="mt-1 text-4xl font-extrabold text-slate-900">{value}</div>
    </div>
  );
}

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
      {children}
    </span>
  );
}

function Section({ title, desc, children }) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white/90 p-6 shadow-sm backdrop-blur">
      <header className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        {desc ? <p className="text-sm text-slate-500">{desc}</p> : null}
      </header>
      {children}
    </section>
  );
}

export default function DashboardDirector() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Conteos
  const [alumnosActivos, setAlumnosActivos] = useState(0);
  const [alumnosInactivos, setAlumnosInactivos] = useState(0);
  const [maestrosActivos, setMaestrosActivos] = useState(0);
  const [maestrosInactivos, setMaestrosInactivos] = useState(0);

  // Catálogos
  const [grados, setGrados] = useState([]);
  const [materias, setMaterias] = useState([]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        const [
          estActivosResp,
          estInactivosResp,
          maeActivosResp,
          maeInactivosResp,
          gradosResp,
          materiasResp,
        ] = await Promise.all([
          listarEstudiantes(true),
          listarEstudiantes(false),
          listarMaestros(true),
          listarMaestros(false),
          listarGrados(),
          listarMaterias(),
        ]);

        if (!mounted) return;

        const toCount = (x) => {
          if (!x) return 0;
          if (Array.isArray(x)) return x.length;
          if (Array.isArray(x?.data)) return x.data.length;
          if (Array.isArray(x?.items)) return x.items.length;
          if (Array.isArray(x?.results)) return x.results.length;
          if (typeof x?.total === "number") return x.total;
          if (typeof x?.count === "number") return x.count;
          return 0;
        };

        setAlumnosActivos(toCount(estActivosResp));
        setAlumnosInactivos(toCount(estInactivosResp));
        setMaestrosActivos(toCount(maeActivosResp));
        setMaestrosInactivos(toCount(maeInactivosResp));

        setGrados(
          Array.isArray(gradosResp)
            ? gradosResp
            : Array.isArray(gradosResp?.data)
            ? gradosResp.data
            : Array.isArray(gradosResp?.items)
            ? gradosResp.items
            : Array.isArray(gradosResp?.results)
            ? gradosResp.results
            : []
        );

        setMaterias(
          Array.isArray(materiasResp)
            ? materiasResp
            : Array.isArray(materiasResp?.data)
            ? materiasResp.data
            : Array.isArray(materiasResp?.items)
            ? materiasResp.items
            : Array.isArray(materiasResp?.results)
            ? materiasResp.results
            : []
        );
      } catch (e) {
        if (!mounted) return;
        setErr(String(e?.message || "Error al cargar el dashboard"));
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const materiaById = useMemo(() => {
    const map = new Map();
    (materias || []).forEach((m) => {
      const key = m?._id || m?.id;
      if (key) map.set(String(key), m?.nombre || "");
    });
    return map;
  }, [materias]);

  const materiasDeGrado = (g) => {
    const raw = Array.isArray(g?.materias)
      ? g.materias
      : Array.isArray(g?.id_materias)
      ? g.id_materias
      : [];
    const names = raw
      .map((x) => {
        if (!x) return null;
        if (typeof x === "string") return materiaById.get(String(x)) || null;
        if (typeof x === "object")
          return x?.nombre || materiaById.get(String(x?._id || x?.id)) || null;
        return null;
      })
      .filter(Boolean);
    return names;
  };

  return (
    <div className="mx-auto max-w-7xl p-6">
      {/* encabezado limpio y compacto */}
      <div className="mb-6">
        <h1
          className="
            text-[clamp(2rem,6vw,3.25rem)]
            leading-tight
            font-extrabold
            tracking-tight
            text-slate-900
            drop-shadow-[0_4px_8px_rgba(2,6,23,0.14)]
          "
        >
          Dashboard
        </h1>
      </div>

      {/* errores */}
      {err ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {err}
        </div>
      ) : null}

      {/* stats (4 tarjetas) — separación cómoda */}
      <div className="mb-8 grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
        <StatCardDual
          title="ALUMNOS"
          leftLabel="ACTIVOS"
          leftValue={alumnosActivos}
          rightLabel="INACTIVOS"
          rightValue={alumnosInactivos}
        />
        <StatCardDual
          title="MAESTROS"
          leftLabel="ACTIVOS"
          leftValue={maestrosActivos}
          rightLabel="INACTIVOS"
          rightValue={maestrosInactivos}
        />
        <StatCardSimple title="Grados" value={grados.length} />
        <StatCardSimple title="Materias (totales)" value={materias.length} />
      </div>

      {/* grados como tarjetas separadas */}
      <Section
        title="Grados"
        desc="Cada tarjeta muestra el grado, el total de materias y la lista de materias asignadas."
      >
        {loading ? (
          <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-3xl border border-slate-200 bg-slate-100/70"
                aria-busy="true"
                role="status"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(260px,1fr))]">
            {grados.map((g) => {
              const names = materiasDeGrado(g);
              return (
                <div
                  key={g?._id || g?.id || g?.nombre}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm
                             transform-gpu transition-all duration-200 ease-out
                             hover:-translate-y-1 hover:scale-[1.01] hover:shadow-md"
                >
                  <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-indigo-100 opacity-50 transition group-hover:opacity-70" />
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {g?.nombre || "—"}
                    </h3>
                    <span className="rounded-xl bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {names.length} materia{names.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {names.length ? (
                      names.map((n, idx) => <Chip key={idx}>{n}</Chip>)
                    ) : (
                      <span className="text-sm text-slate-500">Sin materias</span>
                    )}
                  </div>
                </div>
              );
            })}
            {!grados.length && !loading && (
              <div className="col-span-full rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-slate-500">
                No hay grados registrados.
              </div>
            )}
          </div>
        )}
      </Section>
    </div>
  );
}

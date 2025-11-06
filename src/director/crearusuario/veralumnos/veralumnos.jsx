// veralumnos.jsx
import { useEffect, useMemo, useState } from "react";
import {
  activarEstudiante,
  actualizarEstudiante,
  eliminarEstudiante,
} from "../../../services/estudianteService";
import useVerAlumnos from "./useVerAlumnos.js";
import Button, { Badge, Field, Td, Th, Toast } from "./veralumnosstyles.jsx";

// Heroicons (Tailwind Icons)
import {
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

/* ============================================================
   ConfirmDialog (con estilo defensivo embebido)
   ============================================================ */
function ConfirmDialog({ open, text, onClose, onAccept, title = "Confirmación" }) {
  if (!open) return null;

  const message =
    (typeof text === "string" && text.trim()) ||
    "¿Deseas cambiar el grado? Puede afectar el proceso del alumno.";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />

      {/* Estilo defensivo: fuerza texto negro en el modal */}
      <style>{`
        .vl-modal, .vl-modal * {
          color: #0B1220 !important;
          -webkit-text-fill-color: #0B1220 !important;
          text-shadow: none !important;
          mix-blend-mode: normal !important;
          opacity: 1 !important;
        }
        .vl-modal .btn-danger, .vl-modal .btn-danger * {
          color: #FFFFFF !important;
          -webkit-text-fill-color: #FFFFFF !important;
        }
      `}</style>

      <div className="vl-modal relative z-[101] w-[min(560px,92vw)] overflow-hidden rounded-2xl bg-white p-6 shadow-2xl">
        <div className="text-center">
          <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
        </div>
        <div className="px-2 pt-3 pb-2">
          <p className="mx-auto max-w-[56ch] text-base leading-relaxed">{message}</p>
        </div>
        <div className="mt-5 flex justify-center gap-3 px-2 pb-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-medium hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => { onAccept?.(); onClose?.(); }}
            className="btn-danger rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            Sí
          </button>
        </div>
      </div>
    </div>
  );
}

/* ======= Modal de promoción (con estilo defensivo embebido) ======= */
function BulkPromoteModal({
  open,
  onClose,
  alumnos,
  gradoActual,
  gradoSiguiente,
  onConfirm,
  loading,
}) {
  const [selected, setSelected] = useState(new Set());
  const [query, setQuery] = useState("");

  const norm = (s) =>
    String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase();

  useEffect(() => {
    setSelected(new Set());
    setQuery("");
  }, [open, alumnos]);

  const alumnosFiltrados = useMemo(() => {
    const q = norm(query);
    if (!q) return alumnos;
    return alumnos.filter((a) => {
      const nombre = norm(a?.nombre);
      const apellido = norm(a?.apellido);
      const correo = norm(a?.correo || a?.id_usuario?.correo || a?.usuario?.correo || "");
      return nombre.includes(q) || apellido.includes(q) || correo.includes(q);
    });
  }, [alumnos, query]);

  const allIds = useMemo(
    () => alumnosFiltrados.map((a) => String(a?._id || a?.id)).filter(Boolean),
    [alumnosFiltrados]
  );
  const allSelected = selected.size > 0 && allIds.every((id) => selected.has(id));

  const toggleOne = (id) =>
    setSelected((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });

  const toggleAll = () =>
    setSelected((prev) => {
      if (prev.size && allIds.every((id) => prev.has(id))) return new Set();
      const next = new Set(prev);
      allIds.forEach((id) => next.add(id));
      return next;
    });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Estilo defensivo: fuerza texto negro en el modal */}
      <style>{`
        .vl-modal, .vl-modal * {
          color: #0B1220 !important;
          -webkit-text-fill-color: #0B1220 !important;
          text-shadow: none !important;
          mix-blend-mode: normal !important;
          opacity: 1 !important;
        }
        .vl-modal .btn-danger, .vl-modal .btn-danger * {
          color: #FFFFFF !important;
          -webkit-text-fill-color: #FFFFFF !important;
        }
      `}</style>

      <div className="vl-modal absolute left-1/2 top-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 text-center">
          <h2 className="text-xl font-extrabold tracking-tight">
            Pasar alumnos de {gradoActual?.nombre || "—"} a {gradoSiguiente?.nombre || "—"}
          </h2>
          {!gradoSiguiente && (
            <p className="mt-1 text-sm">Este es el último grado. No hay un grado siguiente.</p>
          )}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar alumno en este grado…"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              aria-label="Buscar alumno en modal"
            />
            <MagnifyingGlassIcon className="pointer-events-none absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
          </div>

          <div className="flex items-center gap-3">
            <input
              id="bulkSelectAll"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              checked={allSelected}
              onChange={toggleAll}
            />
            <label htmlFor="bulkSelectAll" className="text-sm">
              Seleccionar todo ({alumnosFiltrados.length})
            </label>
            <span className="text-sm">
              Seleccionados: <b>{selected.size}</b>
            </span>
          </div>
        </div>

        <div className="max-h-[50vh] overflow-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <Th className="w-12" />
                <Th>Nombre</Th>
                <Th>Apellido</Th>
                <Th>Correo</Th>
              </tr>
            </thead>
            <tbody>
              {alumnosFiltrados.length ? (
                alumnosFiltrados.map((a) => {
                  const id = String(a?._id || a?.id);
                  const correo = a?.correo || a?.id_usuario?.correo || a?.usuario?.correo || "—";
                  return (
                    <tr key={id} className="border-t">
                      <Td className="w-12">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          checked={selected.has(id)}
                          onChange={() => toggleOne(id)}
                        />
                      </Td>
                      <Td className="font-medium">{a?.nombre || "—"}</Td>
                      <Td>{a?.apellido || "—"}</Td>
                      <Td className="text-slate-700">{correo}</Td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="p-6 text-center">
                    No hay alumnos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Button
            type="button"
            onClick={onClose}
            className="border border-slate-200 bg-white hover:bg-slate-50 focus:ring-slate-400"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => onConfirm(Array.from(selected))}
            disabled={!gradoSiguiente || selected.size === 0 || loading}
            className={
              !gradoSiguiente || selected.size === 0 || loading
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600"
            }
          >
            {loading ? "Moviendo…" : `Mover a ${gradoSiguiente?.nombre || "siguiente grado"}`}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PANTALLA PRINCIPAL
   ============================================================ */
export default function VerAlumnos() {
  const {
    role,
    loading,
    ok,
    err,
    setOk,
    setErr,
    alumnosOrdenadosFiltrados,
    activosCount,
    inactivosCount,
    verActivos,
    setVerActivos,
    gradoNameFromAlumno,
    getActivoFromAlumno,
    getCorreoFromAlumno,
    editOpen,
    openEdit,
    onSave,
    setEditOpen,
    edit,
    setEdit,
    grados,
    search,
    setSearch,
    refreshAll,
  } = useVerAlumnos();

  const [gradoSel, setGradoSel] = useState(""); // "" = Todos
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, text: "", onAccept: null });

  const isReadOnlyInactive = edit.prevActivo === false;

  const idOf = (v) => (v && typeof v === "object" ? (v._id || v.id || "") : v ? String(v) : "");

  // tabla por grado y conteos
  const { alumnosTabla, countsByGrade, totalCount } = useMemo(() => {
    const counts = new Map();
    for (const a of alumnosOrdenadosFiltrados) {
      const gid = String(a?.id_grado?._id || a?.id_grado || a?.grado?.id || a?.grado_id || "");
      counts.set(gid, (counts.get(gid) || 0) + 1);
    }
    const filtered = gradoSel
      ? alumnosOrdenadosFiltrados.filter((a) => {
          const gid = String(a?.id_grado?._id || a?.id_grado || a?.grado?.id || a?.grado_id || "");
          return gid === String(gradoSel);
        })
      : alumnosOrdenadosFiltrados;

    return { alumnosTabla: filtered, countsByGrade: counts, totalCount: alumnosOrdenadosFiltrados.length };
  }, [alumnosOrdenadosFiltrados, gradoSel]);

  // grado actual / siguiente
  const gradoActual = useMemo(
    () => grados.find((g) => String(idOf(g)) === String(gradoSel)) || null,
    [grados, gradoSel]
  );
  const nextGrade = useMemo(() => {
    if (!gradoActual) return null;
    const idx = grados.findIndex((g) => String(idOf(g)) === String(gradoSel));
    if (idx < 0 || idx >= grados.length - 1) return null;
    return grados[idx + 1] || null;
  }, [gradoActual, grados, gradoSel]);

  // acciones backend (usando mensajes del service)
  async function onRemove(a) {
    try {
      const resp = await eliminarEstudiante(a?._id || a?.id);
      setOk(resp?.message || "Operación realizada.");
      await refreshAll();
    } catch (e) {
      setErr(String(e?.message || "No se pudo eliminar"));
    }
  }

  async function onActivate(a) {
    try {
      const resp = await activarEstudiante(a?._id || a?.id);
      setOk(resp?.message || "Activación exitosa.");
      await refreshAll();
    } catch (e) {
      setErr(String(e?.message || "No se pudo activar"));
    }
  }

  async function confirmarPromocion(idsSeleccionados) {
    if (!nextGrade || !idsSeleccionados?.length) return;
    const nextId = idOf(nextGrade);
    try {
      setBulkLoading(true);
      setOk("");
      setErr("");

      const results = await Promise.allSettled(
        idsSeleccionados.map((estId) => actualizarEstudiante(estId, { id_grado: nextId }))
      );
      const fails = results.filter((r) => r.status === "rejected").length;

      if (fails > 0) setErr(`Algunos alumnos no se pudieron mover (${fails}).`);
      else setOk("Alumnos movidos correctamente.");

      await refreshAll();
      setBulkOpen(false);
    } catch (e) {
      setErr(String(e?.message || "No se pudo completar la acción."));
    } finally {
      setBulkLoading(false);
    }
  }

  // ---------- bloqueo de cambio de grado ----------
  const [allowGradeEdit, setAllowGradeEdit] = useState(false);
  useEffect(() => {
    if (editOpen) setAllowGradeEdit(false);
  }, [editOpen, edit?._id]);
  // ------------------------------------------------

  return (
    <div className="p-6 space-y-6">
      <Toast show={!!ok} color="green">{ok}</Toast>
      <Toast show={!!err} color="red">{err}</Toast>

      {/* Confirm dialog */}
      <ConfirmDialog
        open={confirm.open}
        text={confirm.text}
        onClose={() => setConfirm({ open: false, text: "", onAccept: null })}
        onAccept={confirm.onAccept}
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Estudiantes</h1>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar alumno..."
              className="w-64 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              aria-label="Buscar alumno"
            />
            <MagnifyingGlassIcon className="pointer-events-none absolute right-3 top-2.5 h-5 w-5 text-slate-400" />
          </div>

          {/* Maestro ve solo activos; los demás pueden alternar */}
          {role !== "maestro" && (
            <>
              <Button
                className={
                  (verActivos
                    ? "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600 "
                    : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-slate-400 ") +
                  "min-w-36"
                }
                onClick={() => setVerActivos(true)}
              >
                Activos <span className="ml-2 rounded-lg bg-white/20 px-2">{activosCount}</span>
              </Button>
              <Button
                className={
                  (!verActivos
                    ? "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-600 "
                    : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-slate-400 ") +
                  "min-w-36"
                }
                onClick={() => setVerActivos(false)}
              >
                Inactivos <span className="ml-2 rounded-lg bg-white/20 px-2">{inactivosCount}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Chips de grado */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => setGradoSel("")}
          aria-pressed={gradoSel === ""}
          className={
            "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm " +
            (gradoSel === ""
              ? "border-indigo-300 bg-indigo-50 text-indigo-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")
          }
        >
          Todos
          <span className="rounded-full bg-slate-100 px-2 text-xs">{totalCount}</span>
        </button>

        {grados.map((g) => {
          const id = idOf(g);
          const active = String(gradoSel) === String(id);
          const count = countsByGrade.get(String(id)) || 0;
          return (
            <button
              key={id}
              onClick={() => setGradoSel(id)}
              aria-pressed={active}
              className={
                "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm " +
                (active
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : count === 0
                    ? "border-slate-200 bg-white text-slate-400 cursor-pointer"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")
              }
              title={g?.nombre || "—"}
            >
              {g?.nombre || "—"}
              <span className="rounded-full bg-slate-100 px-2 text-xs">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Botón panel promoción */}
      {gradoSel && (
        <div className="flex items-center justify-end">
          <Button
            onClick={() => setBulkOpen(true)}
            disabled={!nextGrade || alumnosTabla.length === 0}
            className={
              !nextGrade || alumnosTabla.length === 0
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600"
            }
          >
            Pasar a: {nextGrade?.nombre || "—"}
          </Button>
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Nombre</Th>
              <Th>Apellido</Th>
              <Th>Correo</Th>
              <Th>Grado</Th>
              <Th className="text-center">Estado</Th>
              <Th className="text-right">Acciones</Th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">Cargando…</td>
              </tr>
            ) : alumnosTabla.length ? (
              alumnosTabla.map((a) => {
                const activo = getActivoFromAlumno(a);
                const correo = getCorreoFromAlumno(a);
                const isInactivosView = role !== "maestro" ? !verActivos : false;

                return (
                  <tr key={a?._id || a?.id} className="border-t">
                    <Td className="font-medium">{a?.nombre || "—"}</Td>
                    <Td>{a?.apellido || "—"}</Td>
                    <Td className="text-slate-600">{correo}</Td>
                    <Td>{a?.id_grado?.nombre ?? gradoNameFromAlumno(a)}</Td>
                    <Td className="text-center">
                      {activo ? <Badge color="green">Activo</Badge> : <Badge color="red">Inactivo</Badge>}
                    </Td>

                      <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isInactivosView ? (
                          <Button
                            className="rounded-xl border border-emerald-200 bg-white px-3 py-1 text-emerald-700 hover:bg-emerald-50 focus:ring-emerald-400"
                            onClick={() => onActivate(a)}
                            title="Reactivar"
                            aria-label="Reactivar"
                          >
                            Reactivar
                          </Button>
                        ) : (
                          <>
                            <Button
                              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 focus:ring-slate-400"
                              onClick={() => openEdit(a)}
                              title="Editar"
                              aria-label="Editar"
                            >
                              <PencilSquareIcon className="h-5 w-5" />
                            </Button>

                            <Button
                              className="rounded-xl border border-rose-200 bg-white p-2 text-rose-700 hover:bg-rose-50 focus:ring-rose-400"
                              title="Eliminar / Inactivar"
                              aria-label="Eliminar"
                              onClick={() =>
                                setConfirm({
                                  open: true,
                                  text:
                                    "¿Seguro que deseas continuar? Si el estudiante tiene relaciones se inactivará; si no, se eliminará permanentemente.",
                                  onAccept: () => onRemove(a),
                                })
                              }
                            >
                              <TrashIcon className="h-5 w-5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </Td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  {gradoSel
                    ? "No hay alumnos en este grado."
                    : `No hay estudiantes ${role === "maestro" ? "activos" : verActivos ? "activos" : "inactivos"}.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de promoción */}
      <BulkPromoteModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        alumnos={alumnosTabla}
        gradoActual={gradoActual}
        gradoSiguiente={nextGrade}
        loading={bulkLoading}
        onConfirm={(idsSeleccionados) =>
          setConfirm({
            open: true,
            text: `¿Deseas pasar ${idsSeleccionados.length} alumno${
              idsSeleccionados.length === 1 ? "" : "s"
            } de ${gradoActual?.nombre || "—"} a ${
              nextGrade?.nombre || "siguiente grado"
            }?`,
            onAccept: () => confirmarPromocion(idsSeleccionados),
          })
        }
      />

      {/* MODAL Editar estudiante (con estilo defensivo embebido) */}
      {editOpen && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setEditOpen(false)} />

          {/* Estilo defensivo: fuerza texto negro en el panel de edición */}
          <style>{`
            .vl-modal, .vl-modal * {
              color: #0B1220 !important;
              -webkit-text-fill-color: #0B1220 !important;
              text-shadow: none !important;
              mix-blend-mode: normal !important;
              opacity: 1 !important;
            }
            .vl-modal .btn-danger, .vl-modal .btn-danger * {
              color: #FFFFFF !important;
              -webkit-text-fill-color: #FFFFFF !important;
            }
          `}</style>

          <div className="vl-modal absolute right-0 top-0 h-full w-full max-w-md overflow-auto bg-white p-6 shadow-2xl">
            <div className="mb-4 text-center">
              <h2 className="text-xl font-extrabold tracking-tight">Editar estudiante</h2>
            </div>

            <form className="grid gap-4" onSubmit={onSave}>
              {isReadOnlyInactive ? (
                <>
                  <Field label="Nombre">
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                      value={edit.nombre}
                      disabled
                      readOnly
                    />
                  </Field>
                  <Field label="Apellido">
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                      value={edit.apellido}
                      disabled
                      readOnly
                    />
                  </Field>
                  <Field label="Correo">
                    <input
                      type="email"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                      value={edit.correo}
                      disabled
                      readOnly
                    />
                  </Field>
                  <Field label="Grado">
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                      value={(grados.find((g) => (g._id || g.id) === edit.id_grado)?.nombre) || "—"}
                      disabled
                      readOnly
                    />
                  </Field>

                  <div className="mt-2 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      onClick={() => setEditOpen(false)}
                      className="border border-slate-200 bg-white hover:bg-slate-50 focus:ring-slate-400"
                    >
                      Cerrar
                    </Button>
                    <Button type="submit" className="bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600">
                      Guardar
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Field label="Nombre">
                    <input
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      value={edit.nombre}
                      onChange={(e) => setEdit((s) => ({ ...s, nombre: e.target.value }))}
                      required
                    />
                  </Field>

                  <Field label="Apellido">
                    <input
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      value={edit.apellido}
                      onChange={(e) => setEdit((s) => ({ ...s, apellido: e.target.value }))}
                      required
                    />
                  </Field>

                  <Field label="Correo">
                    <input
                      type="email"
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                      value={edit.correo}
                      disabled
                      readOnly
                    />
                  </Field>

                  {/* Bloqueo de cambio de grado */}
                  <Field label="Grado">
                    <select
                      className={
                        "w-full rounded-xl border bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 " +
                        (allowGradeEdit ? "border-slate-200" : "border-indigo-300")
                      }
                      value={edit.id_grado}
                      onChange={(e) => setEdit((s) => ({ ...s, id_grado: e.target.value }))}
                      onMouseDown={(e) => {
                        if (!allowGradeEdit) {
                          e.preventDefault();
                          setConfirm({
                            open: true,
                            text: "¿Deseas cambiar el grado? Puede afectar el proceso del alumno.",
                            onAccept: () => setAllowGradeEdit(true),
                          });
                        }
                      }}
                      aria-disabled={!allowGradeEdit}
                    >
                      {grados.map((g) => (
                        <option key={g?._id || g?.id} value={g?._id || g?.id}>
                          {g?.nombre}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {/* fin bloqueo */}

                  <div className="mt-2 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      onClick={() => setEditOpen(false)}
                      className="border border-slate-200 bg-white hover:bg-slate-50 focus:ring-slate-400"
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      className="bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600"
                    >
                      Guardar cambios
                    </Button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

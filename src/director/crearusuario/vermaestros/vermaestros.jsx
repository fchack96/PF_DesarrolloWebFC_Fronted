// src/director/maestros/VerMaestros.jsx
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import useVerMaestros from "./useVerMaestros.js";
import Button, { Badge, Chip, Field, Td, Th, Toast } from "./vermaestrostyles.jsx";

/* Iconos inline solo para acciones */
const Icon = {
  Pencil: (props) => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  ),
  Trash: (props) => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Refresh: (props) => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <polyline points="21 3 21 9 15 9" />
    </svg>
  ),
};

/* ===== ConfirmDialog ===== */
function ConfirmDialog({ open, text, onClose, onAccept, title = "Confirmación" }) {
  if (!open) return null;
  const msg = typeof text === "string" && text.trim() ? text : "¿Seguro que deseas continuar?";
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        style={{ color: "#0B1220", WebkitTextFillColor: "#0B1220" }}
      >
        <div className="mb-4 text-center">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm" style={{ color: "#0B1220", WebkitTextFillColor: "#0B1220" }}>
            {msg}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

export default function VerMaestros() {
  const {
    loading, ok, err,
    maestros, maestrosOrdenadosFiltrados,
    activosCount, inactivosCount, verActivos, setVerActivos,
    grados, search, setSearch, selectedGradoId, setSelectedGradoId, gradeCounts,
    gradoNameFromMaestro, getMateriasDeMaestroEnGrado, getCorreoFromMaestro, getActivoFromMaestro,
    editOpen, openEdit, onSave, setEditOpen, edit, setEdit,
    asignacionesUI, modalGradoId, setModalGradoId, materiaSearch, setMateriaSearch,
    materiasPorGrado, gradosByIdName, addGradoToUI, removeGradoFromUI,
    addMateria, removeMateria, materiasDisponibles, gradosNoAsignados,
    onRemove, onActivate,
    confirm, closeConfirm,
  } = useVerMaestros();

  const todosCount = useMemo(() => {
    const lista = (maestros || []).filter((m) => (verActivos ? getActivoFromMaestro(m) : !getActivoFromMaestro(m)));
    const q = norm(search);
    if (!q) return lista.length;
    return lista.filter((m) => {
      const nombre = norm(m?.nombre);
      const apellido = norm(m?.apellido);
      const correo = norm(getCorreoFromMaestro(m));
      const grado = norm(gradoNameFromMaestro(m));
      return nombre.includes(q) || apellido.includes(q) || correo.includes(q) || grado.includes(q);
    }).length;
  }, [maestros, verActivos, search]);

  const getGradosDeMaestro = (m) => {
    const filas = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
    const names = []; const seen = new Set();
    for (const r of filas) {
      const gid = String(r?.id_grado?._id || r?.id_grado?.id || r?.id_grado || "");
      const name = gradosByIdName.get(gid) || r?.id_grado?.nombre || "";
      if (name && !seen.has(name)) { seen.add(name); names.push(name); }
    }
    const fallback = gradoNameFromMaestro(m);
    if (!names.length && fallback && fallback !== "—") names.push(fallback);
    return names;
  };

  const isInactivosView = !verActivos;
  const showMateriaCol = verActivos && !!selectedGradoId;

  return (
    <div className="p-6 space-y-6">
      <Toast show={!!ok} color="green">{ok}</Toast>
      <Toast show={!!err} color="red">{err}</Toast>

      <ConfirmDialog open={confirm.open} text={confirm.text} onClose={closeConfirm} onAccept={confirm.onAccept || closeConfirm} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Maestros</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar maestro…"
              className="w-64 rounded-xl border border-slate-300 bg-white pl-10 pr-3 py-2 text-sm
                         focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Buscar maestro"
            />
          </div>

          <Button
            className={(verActivos
                ? "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600 "
                : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-slate-400 ") + "min-w-36"}
            onClick={() => setVerActivos(true)}
          >
            Activos <span className="ml-2 rounded-lg bg-white/20 px-2">{activosCount}</span>
          </Button>
          <Button
            className={(!verActivos
                ? "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-600 "
                : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-slate-400 ") + "min-w-36"}
            onClick={() => { setVerActivos(false); setSelectedGradoId(""); }}
          >
            Inactivos <span className="ml-2 rounded-lg bg-white/20 px-2">{inactivosCount}</span>
          </Button>
        </div>
      </div>

      {/* Chips de grados */}
      <div className="flex flex-wrap items-center gap-3">
        <Chip active={!selectedGradoId} onClick={() => setSelectedGradoId("")} count={todosCount}>Todos</Chip>
        {verActivos && grados.map((g) => (
          <Chip
            key={g?._id || g?.id}
            active={String(selectedGradoId) === String(g?._id || g?.id)}
            onClick={() => setSelectedGradoId(String(g?._id || g?.id))}
            count={gradeCounts.get(String(g?._id || g?.id)) || 0}
          >
            {g?.nombre}
          </Chip>
        ))}
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Nombre</Th>
              <Th>Apellido</Th>
              <Th>Correo</Th>
              {!showMateriaCol ? (
                <>
                  <Th>Grado</Th>
                  <Th className="text-center">Estado</Th>
                  <Th className="text-right">Acciones</Th>
                </>
              ) : (
                <>
                  <Th>Materia</Th>
                  <Th className="text-center">Estado</Th>
                </>
              )}
            </tr>
          </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={showMateriaCol ? 6 : 7} className="p-6 text-center text-slate-500">Cargando…</td>
            </tr>
          ) : maestrosOrdenadosFiltrados.length ? (
            maestrosOrdenadosFiltrados.map((m) => {
              const correo = getCorreoFromMaestro(m) || "—";
              const activo = getActivoFromMaestro(m);
              const materias = showMateriaCol ? getMateriasDeMaestroEnGrado(m, selectedGradoId) : [];
              const gradosDeMaestro = getGradosDeMaestro(m);

              return (
                <tr key={m?._id || m?.id} className="border-t align-top">
                  <Td className="font-medium">{m?.nombre || "—"}</Td>
                  <Td>{m?.apellido || "—"}</Td>
                  <Td className="text-slate-600">{correo}</Td>

                  {!showMateriaCol ? (
                    <>
                      <Td>
                        <div className="flex flex-wrap items-center gap-2">
                          {gradosDeMaestro.length ? (
                            gradosDeMaestro.map((gName) => (
                              <span key={gName} className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                                {gName}
                              </span>
                            ))
                          ) : (
                            <span className="text-sm text-slate-400">—</span>
                          )}
                        </div>
                      </Td>

                      <Td className="text-center">
                        {activo ? <Badge color="green">Activo</Badge> : <Badge color="red">Inactivo</Badge>}
                      </Td>

                      <Td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isInactivosView ? (
                            // === ÚNICO CAMBIO: texto "Reactivar" en vez del ícono ===
                            <Button
                              className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-emerald-700 hover:bg-emerald-50 focus:ring-emerald-400"
                              onClick={() => onActivate(m)}
                              title="Reactivar"
                              aria-label="Reactivar"
                            >
                              Reactivar
                            </Button>
                          ) : (
                            <>
                              <Button
                                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 focus:ring-slate-400"
                                onClick={() => openEdit(m)}
                                title="Editar"
                                aria-label="Editar"
                              >
                                <Icon.Pencil />
                              </Button>
                              <Button
                                className="rounded-xl border border-rose-200 bg-white p-2 text-rose-700 hover:bg-rose-50 focus:ring-rose-400"
                                onClick={() => onRemove(m)}
                                title="Eliminar / Inactivar"
                                aria-label="Eliminar / Inactivar"
                              >
                                <Icon.Trash />
                              </Button>
                            </>
                          )}
                        </div>
                      </Td>
                    </>
                  ) : (
                    <>
                      <Td className="py-3">
                        <div className="mb-2 flex justify-end">
                          <Button
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 focus:ring-slate-400"
                            onClick={() => openEdit(m, selectedGradoId)}
                            title="Editar materias de este grado"
                          >
                            Editar
                          </Button>
                        </div>
                        <div className="flex flex-col gap-2">
                          {materias.length ? (
                            materias.map((mat) => (
                              <span key={mat} className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                                {mat}
                              </span>
                            ))
                          ) : (
                            <div className="text-sm text-slate-400">— Sin materias —</div>
                          )}
                        </div>
                      </Td>

                      <Td className="text-center">
                        {activo ? <Badge color="green">Activo</Badge> : <Badge color="red">Inactivo</Badge>}
                      </Td>
                    </>
                  )}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={showMateriaCol ? 6 : 7} className="p-6 text-center text-slate-500">
                No hay maestros {isInactivosView ? "inactivos" : "activos"}.
              </td>
            </tr>
          )}
        </tbody>
        </table>
      </div>

      {/* Modal de edición */}
      {editOpen && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={() => setEditOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-full max-w-3xl overflow-auto bg-white p-6 shadow-2xl">
            <div className="mb-4 text-center">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Editar maestro</h2>
            </div>

            <form className="grid gap-6" onSubmit={onSave}>
              {/* CAMPOS BÁSICOS */}
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Nombre">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    value={edit.nombre}
                    onChange={(e) => setEdit((s) => ({ ...s, nombre: e.target.value }))}
                    required
                  />
                </Field>
                <Field label="Apellido">
                  <input
                    type="text"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    value={edit.apellido}
                    onChange={(e) => setEdit((s) => ({ ...s, apellido: e.target.value }))}
                    required
                  />
                </Field>
                <Field label="Correo">
                  <input
                    type="email"
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
                    value={edit.correo}
                    disabled
                    readOnly
                  />
                </Field>
              </div>

              {/* GRADOS ASIGNADOS */}
              <div className="mt-2">
                <h3 className="mb-2 text-sm font-semibold text-slate-700">Grados asignados</h3>

                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {asignacionesUI.length === 0 ? (
                    <span className="text-sm text-slate-500">Sin grados asignados.</span>
                  ) : (
                    asignacionesUI.map((g) => (
                      <button
                        key={g.id_grado}
                        type="button"
                        onClick={() => setModalGradoId(g.id_grado)}
                        className={`rounded-full px-4 py-2 text-sm border transition ${
                          String(modalGradoId) === String(g.id_grado)
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {gradosByIdName.get(String(g.id_grado)) || "—"}
                      </button>
                    ))
                  )}
                </div>

                {!selectedGradoId && (
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <select
                      className="w-64 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      onChange={(e) => {
                        if (e.target.value) {
                          addGradoToUI(e.target.value);
                          setModalGradoId(e.target.value);
                          e.target.value = "";
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>Agregar grado…</option>
                      {gradosNoAsignados(asignacionesUI).map((g) => (
                        <option key={g?._id || g?.id} value={g?._id || g?.id}>{g?.nombre}</option>
                      ))}
                    </select>

                    {modalGradoId && (
                      <Button
                        type="button"
                        onClick={() => removeGradoFromUI(modalGradoId)}
                        className="border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 focus:ring-rose-400"
                      >
                        Quitar grado seleccionado
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* MATERIAS DEL GRADO ACTUAL */}
              {modalGradoId && (
                <div
                  className="grid gap-4 rounded-2xl border border-slate-200"
                  style={{ color: "#0B1220", WebkitTextFillColor: "#0B1220" }}
                >
                  <div className="flex items-center justify-between rounded-t-2xl bg-[oklch(95.6%_0.045_203.388)] px-4 py-3">
                    <h3 className="text-sm font-semibold" style={{ color: "#0B1220" }}>
                      Materias en {gradosByIdName.get(String(modalGradoId)) || "—"}
                    </h3>
                    <input
                      value={materiaSearch}
                      onChange={(e) => setMateriaSearch(e.target.value)}
                      placeholder="Buscar materia…"
                      className="w-64 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>

                  {(() => {
                    const disp = materiasPorGrado.get(String(modalGradoId)) || [];
                    const currentIds = asignacionesUI.find((x) => String(x.id_grado) === String(modalGradoId))?.materias || [];
                    const q = norm(materiaSearch);

                    const seleccionadas = disp.filter((m) => currentIds.includes(m.id)).filter((m) => !q || norm(m.nombre).includes(q));
                    const disponibles  = disp.filter((m) => !currentIds.includes(m.id)).filter((m) => !q || norm(m.nombre).includes(q));

                    return (
                      <div className="p-4">
                        <div className="rounded-xl border border-rose-200/50 bg-rose-50/50 p-4">
                          <p className="mb-3 text-xs font-semibold">Seleccionadas</p>
                          <div className="flex flex-wrap items-center gap-2">
                            {seleccionadas.length === 0 ? (
                              <span className="text-sm text-slate-500">Ninguna</span>
                            ) : (
                              seleccionadas.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => removeMateria(modalGradoId, m.id)}
                                  className="inline-flex whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 hover:bg-rose-100"
                                  title="Quitar materia"
                                >
                                  {m.nombre}
                                </button>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="mt-4 rounded-xl border border-emerald-200/50 bg-emerald-50/50 p-4">
                          <p className="mb-3 text-xs font-semibold">Disponibles</p>
                          <div className="flex flex-wrap items-center gap-2">
                            {disponibles.length === 0 ? (
                              <span className="text-sm text-slate-500">No hay más materias</span>
                            ) : (
                              disponibles.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => addMateria(modalGradoId, m.id)}
                                  className="inline-flex whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs text-emerald-700 hover:bg-emerald-100"
                                  title="Agregar materia"
                                >
                                  {m.nombre}
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="mt-6 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400"
                >
                  Cancelar
                </Button>
                <Button className="bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-600">
                  Guardar cambios
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from "react";

// Helpers
const idOf = (x) => (typeof x === "string" ? x : x?._id || x?.id || x?.Id || "");
const nameOf = (item, all) => {
  if (!item) return "";
  if (typeof item === "string") {
    const found = all.find((m) => idOf(m) === item);
    return found?.nombre || "";
  }
  return item.nombre || "";
};

/** Paletas por tarjeta (panel izquierdo + chips que combinan) */
const PALETTES = [
  { left: "from-violet-500 to-indigo-600", chip: "bg-violet-50 text-violet-800 border-violet-200", chipX: "text-rose-600 hover:text-rose-700", btnPrimary: "bg-indigo-600 hover:bg-indigo-500", accent: "accent-indigo-600" },
  { left: "from-emerald-500 to-teal-600", chip: "bg-emerald-50 text-emerald-800 border-emerald-200", chipX: "text-rose-600 hover:text-rose-700", btnPrimary: "bg-teal-600 hover:bg-teal-500", accent: "accent-teal-600" },
  { left: "from-sky-500 to-blue-600", chip: "bg-sky-50 text-sky-800 border-sky-200", chipX: "text-rose-600 hover:text-rose-700", btnPrimary: "bg-sky-600 hover:bg-sky-500", accent: "accent-sky-600" },
  { left: "from-amber-500 to-orange-600", chip: "bg-amber-50 text-amber-900 border-amber-200", chipX: "text-rose-600 hover:text-rose-700", btnPrimary: "bg-orange-600 hover:bg-orange-500", accent: "accent-orange-600" },
  { left: "from-rose-500 to-pink-600", chip: "bg-rose-50 text-rose-800 border-rose-200", chipX: "text-rose-600 hover:text-rose-700", btnPrimary: "bg-rose-600 hover:bg-rose-500", accent: "accent-rose-600" },
];

export default function GradosCards({
  grados,
  materias,
  onAskDelete,
  onUpdateName,
  onRemoveMateria,
  onAddMaterias,
}) {
  const [editingGrado, setEditingGrado] = useState({});
  const [editNombreGrado, setEditNombreGrado] = useState({});
  const [openAdd, setOpenAdd] = useState({});
  const [bufferAdd, setBufferAdd] = useState({});

  if (!grados?.length) return <div className="text-sm text-slate-500">Aún no hay grados.</div>;

  return (
    <div className="space-y-6">
      {grados.map((g, i) => {
        const gid = idOf(g);
        const pal = PALETTES[i % PALETTES.length];

        const materiasDelGrado = (g.id_materias || [])
          .map((x) => ({ id: idOf(x), nombre: nameOf(x, materias) }))
          .filter((m) => m.id && m.nombre);

        // cálculo sin hooks
        const setActual = new Set(materiasDelGrado.map((m) => m.id));
        const materiasParaAgregar = (materias || []).filter((m) => !setActual.has(idOf(m)));

        const toggleAdd = (idMat) => {
          const cur = new Set(bufferAdd[gid] || []);
          cur.has(idMat) ? cur.delete(idMat) : cur.add(idMat);
          setBufferAdd((s) => ({ ...s, [gid]: Array.from(cur) }));
        };

        return (
          <div
            key={gid}
            id={`grado-${gid}`}                        // ID para scroll 
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <div className="flex flex-col md:flex-row">
              {/* Panel izquierdo */}
              <div className={`w-full md:w-80 p-5 text-white bg-gradient-to-r ${pal.left}`}>
                {editingGrado[gid] ? (
                  <input
                    value={editNombreGrado[gid] ?? g.nombre}
                    onChange={(e) =>
                      setEditNombreGrado((s) => ({ ...s, [gid]: e.target.value }))
                    }
                    className="w-full bg-white/20 border border-white/30 rounded-lg px-3 py-2 placeholder:text-white/70 focus:outline-none"
                    placeholder="Nombre del grado"
                    autoFocus
                  />
                ) : (
                  <h3 className="text-xl font-semibold drop-shadow-sm">{g.nombre}</h3>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {editingGrado[gid] ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const nuevo = (editNombreGrado[gid] ?? "").trim();
                          if (nuevo) onUpdateName(gid, nuevo);
                          setEditingGrado((s) => ({ ...s, [gid]: false }));
                        }}
                        className={`px-4 py-2 rounded-lg ${pal.btnPrimary} text-white shadow`}
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingGrado((s) => ({ ...s, [gid]: false }))}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGrado((s) => ({ ...s, [gid]: true }));
                          setEditNombreGrado((s) => ({ ...s, [gid]: g.nombre }));
                        }}
                        className={`px-4 py-2 rounded-lg ${pal.btnPrimary} text-white shadow`}
                        title="Editar nombre del grado"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (typeof onAskDelete === "function") {
                            onAskDelete(g);
                          } else {
                            const nombre = g?.nombre ?? "";
                            if (window.confirm(`¿Eliminar el grado “${nombre}”?`)) {
                              console.warn("[GradosCards] onAskDelete no está definido.");
                            }
                          }
                        }}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30"
                        title="Eliminar grado"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Panel derecho */}
              <div className="flex-1 p-5">
                {/* Chips actuales */}
                {materiasDelGrado.length ? (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {materiasDelGrado.map((m) => (
                      <span
                        key={m.id}
                        className={`text-sm pl-3 pr-2 py-1.5 rounded-full border flex items-center gap-2 ${pal.chip}`}
                      >
                        {m.nombre}
                        <button
                          type="button"
                          className={`${pal.chipX}`}
                          title="Quitar del grado"
                          onClick={() => onRemoveMateria(gid, m.id)}
                        >
                          ✖
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 mb-3">Sin materias asignadas</div>
                )}

                {/* Botón: Añadir materia */}
                <div className="mt-2">
                  <button
                    type="button"
                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100"
                    onClick={() => {
                      setBufferAdd((s) => ({ ...s, [gid]: [] }));
                      setOpenAdd((s) => ({ ...s, [gid]: !s[gid] }));
                    }}
                  >
                    Añadir materia
                  </button>
                </div>

                {/* Panel: Añadir materia */}
                {openAdd[gid] && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-sm text-slate-600 mb-2">
                      Selecciona materias para agregar a este grado:
                    </p>
                    <div className="max-h-80 overflow-auto pr-1 space-y-1">
                      {materiasParaAgregar.length === 0 ? (
                        <div className="text-sm text-slate-500">
                          No hay materias disponibles para agregar.
                        </div>
                      ) : (
                        materiasParaAgregar.map((m) => {
                          const mid = idOf(m);
                          const checked = (bufferAdd[gid] || []).includes(mid);
                          const cbId = `add-materia-${gid}-${mid}`;
                          return (
                            <div key={mid} className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50">
                              <input
                                id={cbId}
                                name={`materias-${gid}[]`}
                                type="checkbox"
                                className={pal.accent}
                                checked={checked}
                                onChange={() => toggleAdd(mid)}
                                aria-checked={checked}
                                value={mid}
                              />
                              <label htmlFor={cbId} className="text-sm text-slate-700 cursor-pointer">
                                {m.nombre}
                              </label>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100"
                        onClick={() => setOpenAdd((s) => ({ ...s, [gid]: false }))}
                      >
                        Cerrar
                      </button>
                      <button
                        type="button"
                        className={`px-3 py-1.5 rounded-lg text-white ${pal.btnPrimary}`}
                        onClick={() => {
                          const ids = (bufferAdd[gid] || []).filter(Boolean);
                          if (ids.length) onAddMaterias(gid, ids);
                          setBufferAdd((s) => ({ ...s, [gid]: [] }));
                        }}
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                )}
                {/* /Panel añadir */}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

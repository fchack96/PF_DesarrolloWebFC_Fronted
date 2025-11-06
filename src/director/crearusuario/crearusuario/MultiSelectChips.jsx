import {
    CheckCircleIcon,
    MagnifyingGlassIcon,
    PlusCircleIcon,
    XMarkIcon,
} from "@heroicons/react/24/solid";
import { useMemo, useState } from "react";
import { cls } from "./crearusuariostyles";

export default function MultiSelectChips({
  options = [],
  value = [],
  onChange,
  placeholder = "Buscar materia…",
}) {
  const [q, setQ] = useState("");

  const norm = (s = "") =>
    String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  const selectedSet = useMemo(() => new Set(value), [value]);

  const ordered = useMemo(() => {
    const byName = [...options].sort((a, b) =>
      (a?.nombre || "").localeCompare(b?.nombre || "", "es", { sensitivity: "base" })
    );
    const selected = byName.filter((o) => selectedSet.has(o._id));
    const unselected = byName.filter((o) => !selectedSet.has(o._id));
    return [...selected, ...unselected];
  }, [options, selectedSet]);

  const filtered = useMemo(() => {
    const nq = norm(q);
    if (!nq) return ordered;
    return ordered.filter((o) => norm(o?.nombre).includes(nq));
  }, [ordered, q]);

  const toggle = (id) => {
    if (!onChange) return;
    if (selectedSet.has(id)) onChange(value.filter((v) => v !== id));
    else onChange([...value, id]);
  };

  const remove = (id) => onChange?.(value.filter((v) => v !== id));

  return (
    <div className="space-y-4">
      {/* Chips seleccionados */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ordered.filter(o => selectedSet.has(o._id)).map((o) => (
            <button key={o._id} type="button" onClick={() => remove(o._id)} className={cls.chip} title="Quitar">
              <span className="font-semibold">{o.nombre}</span>
              <XMarkIcon className="h-4 w-4" />
            </button>
          ))}
        </div>
      )}

      {/* Buscador cristal */}
      <div className="relative">
        <MagnifyingGlassIcon className="h-5 w-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder={placeholder}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full rounded-2xl pl-10 pr-3 py-3 text-[15px] border border-white/70
                     bg-white/85 backdrop-blur-md placeholder:text-slate-400
                     focus:outline-none focus:ring-4 focus:ring-blue-200"
        />
      </div>

      {/* Lista clickeable */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-auto pr-1">
        {filtered.length === 0 && <div className="text-sm text-slate-600">No hay resultados…</div>}
        {filtered.map((o) => {
          const isSel = selectedSet.has(o._id);
          return (
            <button
              key={o._id}
              type="button"
              onClick={() => toggle(o._id)}
              className={`${cls.cardItem} ${isSel ? cls.cardItemSel : cls.cardItemUnsel}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[15px]">{o.nombre}</span>
                {isSel ? (
                  <CheckCircleIcon className="h-5 w-5 shrink-0" />
                ) : (
                  <PlusCircleIcon className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

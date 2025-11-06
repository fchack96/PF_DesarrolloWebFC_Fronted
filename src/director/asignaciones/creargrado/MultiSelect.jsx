// src/director/asignaciones/creargrado/MultiSelect.jsx
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Selector múltiple con búsqueda, cierre por click afuera/Escape y portal */
export default function MultiSelect({
  options,
  value,
  onChange,
  placeholder = "Selecciona…",
  disabled = false,
  ariaLabel = "Selector múltiple",
  onClose, // opcional, si el padre quiere reaccionar al cerrar
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  // refs
  const anchorRef = useRef(null);   // contenedor ancla
  const searchRef = useRef(null);   // input de búsqueda
  const dropdownRef = useRef(null); // popup (portal)

  const selectedSet = useMemo(() => new Set(value || []), [value]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return options;
    return options.filter((o) => (o?.label || "").toLowerCase().includes(t));
  }, [q, options]);

  const toggle = (id) => {
    if (disabled) return;
    const s = new Set(selectedSet);
    s.has(id) ? s.delete(id) : s.add(id);
    onChange(Array.from(s));
  };

  const remove = (id) => {
    if (disabled) return;
    onChange((value || []).filter((v) => v !== id));
  };

  const openIfEnabled = () => {
    if (!disabled) setOpen(true);
  };

  // Posicionamiento del dropdown relativo al anchor (full-width)
  const [popupStyle, setPopupStyle] = useState({});
  useEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    setPopupStyle({
      position: "fixed",
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      maxWidth: "100vw",
      zIndex: 99999,
    });
  }, [open]);

  // Al abrir: enfoca buscador y centra ancla
  useEffect(() => {
    if (!open) return;
    anchorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = setTimeout(() => {
      if (searchRef.current) {
        searchRef.current.focus();
        searchRef.current.select();
      }
    }, 150);
    return () => clearTimeout(t);
  }, [open]);

  // Cerrar (y avisar al padre si pasó onClose)
  const handleClose = () => {
    setOpen(false);
    onClose?.();
    anchorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Cerrar con click fuera
  useEffect(() => {
    if (!open) return;
    const onDocDown = (e) => {
      const a = anchorRef.current;
      const d = dropdownRef.current;
      if (!a || !d) return;
      if (a.contains(e.target) || d.contains(e.target)) return;
      handleClose();
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, [open]);

  // Cerrar con Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div
      ref={anchorRef}
      className={`relative ${disabled ? "cursor-not-allowed" : "cursor-default"} scroll-mt-24`}
    >
      {/* Caja (chips) */}
      <div
        className={`min-h-[44px] w-full border rounded-xl px-3 py-2 flex flex-wrap gap-2 items-center bg-white ${
          disabled ? "bg-slate-50 text-slate-400" : ""
        }`}
        onClick={openIfEnabled}
        aria-disabled={disabled}
        aria-label={ariaLabel}
      >
        {value?.length ? (
          value.map((id) => {
            const lab = options.find((o) => o.value === id)?.label || id;
            return (
              <span
                key={id}
                className={`text-xs px-2 py-1 rounded-full border flex items-center gap-1 ${
                  disabled ? "bg-slate-100 text-slate-400" : "bg-slate-100"
                }`}
              >
                {lab}
                <button
                  type="button"
                  className={`hover:text-red-700 ${
                    disabled ? "text-slate-300 pointer-events-none" : "text-red-600"
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(id);
                  }}
                  title={disabled ? "Deshabilitado" : "Quitar"}
                  aria-label={`Quitar ${lab}`}
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </span>
            );
          })
        ) : (
          <span className="text-slate-400">{placeholder}</span>
        )}
      </div>

      {/* Dropdown mediante portal */}
      {open && !disabled &&
        createPortal(
          <div style={popupStyle} ref={dropdownRef}>
            {/* Blindaje de color para evitar texto invisible por estilos globales */}
            <style>{`
              .ms-pop, .ms-pop * {
                color: #0B1220 !important;
                -webkit-text-fill-color: #0B1220 !important;
                text-shadow: none !important;
                mix-blend-mode: normal !important;
              }
            `}</style>

            <div className="ms-pop rounded-xl border bg-white shadow-xl">
              <div className="p-2 border-b">
                <div className="relative">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    ref={searchRef}
                    id="multiselect-search"
                    name="multiselectSearch"
                    className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                    placeholder="Buscar…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.preventDefault();
                    }}
                    aria-label="Buscar materias"
                  />
                </div>
              </div>

              <div className="max-h-80 overflow-auto p-2" role="listbox" aria-label="Lista de materias">
                {filtered.length === 0 ? (
                  <div className="text-sm text-slate-500 px-2 py-3">Sin resultados</div>
                ) : (
                  filtered.map((o) => (
                    <label
                      key={o.value}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        className="accent-indigo-600"
                        checked={selectedSet.has(o.value)}
                        onChange={() => toggle(o.value)}
                        name="materias[]"
                        value={o.value}
                        aria-checked={selectedSet.has(o.value)}
                      />
                      <span className="text-sm">{o.label}</span>
                    </label>
                  ))
                )}
              </div>

              <div className="p-2 border-t flex justify-end">
                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg border hover:bg-slate-50"
                  onClick={handleClose}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

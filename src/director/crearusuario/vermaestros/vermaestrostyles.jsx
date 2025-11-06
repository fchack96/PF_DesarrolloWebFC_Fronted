// Botón principal (default)
export default function Button({ className = "", as: As = "button", ...props }) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition " +
    "focus:outline-none focus:ring-2 focus:ring-offset-2";
  return <As className={`${base} ${className}`} {...props} />;
}

// Etiquetas/estados
export function Badge({ children, color = "gray", className = "" }) {
  const palette = {
    gray: "bg-slate-100 text-slate-700 border-slate-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
    blue: "bg-indigo-50 text-indigo-700 border-indigo-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${palette[color]} ${className}`}>
      {children}
    </span>
  );
}

// Campo con etiqueta superior
export function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`grid gap-1.5 ${className}`}>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
      {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
    </label>
  );
}

// Cabecera de tabla
export function Th({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-left text-xs font-semibold text-slate-600 ${className}`}>
      {children}
    </th>
  );
}

// Celda de tabla
export function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}

// Toast (arriba-derecha)
export function Toast({ show, children, color = "green" }) {
  const palette = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
    blue: "bg-indigo-50 text-indigo-700 border-indigo-200",
  };
  return (
    <div
      className={
        "fixed right-6 top-20 z-50 transition-all duration-300 " +
        (show ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 -translate-y-2")
      }
    >
      <div className={`rounded-xl border px-4 py-3 text-sm shadow ${palette[color]}`}>{children}</div>
    </div>
  );
}

// Chip/pastilla (para filtros por grado)
export function Chip({ active = false, onClick, children, count, className = "" }) {
  const base =
    "flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-offset-2";
  const on = "bg-indigo-600 text-white hover:bg-indigo-700 border-indigo-600 focus:ring-indigo-600";
  const off = "bg-white text-slate-700 hover:bg-slate-50 border-slate-200 focus:ring-slate-400";
  return (
    <button type="button" onClick={onClick} className={`${base} ${active ? on : off} ${className}`}>
      <span>{children}</span>
      {typeof count === "number" && (
        <span className={`rounded-full px-2 text-xs ${active ? "bg-white/20" : "bg-slate-100 text-slate-600"}`}>
          {count}
        </span>
      )}
    </button>
  );
}

// Título de sección (opcional)
export function SectionTitle({ children, className = "" }) {
  return <h2 className={`text-sm font-semibold text-slate-700 ${className}`}>{children}</h2>;
}

/* ============ Modal de confirmación bonito (texto SIEMPRE visible) ============ */
export function ConfirmDialog({
  open,
  title = "Confirmación",
  message = "",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onClose,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Fondo */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      {/* Caja */}
      <div className="relative z-[101] w-[min(560px,92vw)] overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="px-6 pt-5">
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900">{title}</h3>
        </div>

        <div className="px-6 pb-2 pt-3">
          {/* defensivo contra overrides globales */}
          <p className="text-base leading-relaxed" style={{ color: "#0f172a", WebkitTextFillColor: "#0f172a" }}>
            {message || "¿Seguro que deseas continuar?"}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-center gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => { onConfirm?.(); onClose?.(); }}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ Card reutilizable para el modal ============ */
export function Card({ title, actions, children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

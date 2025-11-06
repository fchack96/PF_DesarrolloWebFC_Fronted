// Botón (default export)
export default function Button({ className = "", ...props }) {
  return (
    <button
      className={
        "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 " +
        className
      }
      {...props}
    />
  );
}

// Otros componentes de estilo
export function Badge({ children, color = "gray" }) {
  const palette = {
    gray: "bg-slate-100 text-slate-700 border-slate-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${palette[color]}`}
    >
      {children}
    </span>
  );
}

export function Field({ label, children }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export function Th({ children, className = "" }) {
  return (
    <th className={`px-4 py-3 text-left text-xs font-semibold text-slate-600 ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}

// Toast arriba-derecha
export function Toast({ show, children, color = "green" }) {
  const palette = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    red: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <div
      className={
        "fixed right-6 top-20 z-50 transition-all duration-300 " +
        (show ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 -translate-y-2")
      }
    >
      <div className={`rounded-xl border px-4 py-3 text-sm shadow ${palette[color]}`}>
        {children}
      </div>
    </div>
  );
}
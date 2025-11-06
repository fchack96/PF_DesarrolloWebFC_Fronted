// Tokens y clases centralizadas (Tailwind)
export const EMAIL_DOMAIN = "laspozas.ineb.gt";

// Tema "Academia" (azul marino + slate, sobrio)
export const theme = {
  brand: "indigo",  // base (chips/selección)
  accent: "blue",   // botones y foco
  glowFrom: "from-slate-100",
  glowVia: "via-white",
  glowTo: "to-indigo-50",
};

export const cls = {
  // Fondo sobrio con degradado sutil
  page:
    "min-h-screen max-w-5xl mx-auto px-4 md:px-6 lg:px-10 font-[Poppins] " +
    "bg-gradient-to-br from-slate-50 via-white to-slate-100",

  // Título
  title:
    "text-3xl md:text-4xl font-extrabold tracking-tight mb-6 flex items-center gap-3 text-slate-900",

  // Card cristal sobria
  card:
    `space-y-6 p-6 md:p-8 rounded-3xl border shadow-xl
     bg-gradient-to-br ${theme.glowFrom} ${theme.glowVia} ${theme.glowTo}
     bg-opacity-90 backdrop-blur-md border-white/80`,

  sectionTitle: "text-xl font-semibold text-slate-900",
  grid2: "grid grid-cols-1 md:grid-cols-2 gap-5",
  label: "text-sm font-semibold text-slate-800",

  // Inputs cristal discretos
  input: `mt-1 w-full rounded-2xl px-4 py-3 text-[15px] border border-white/70
          bg-white/85 backdrop-blur-md placeholder:text-slate-400
          focus:outline-none focus:ring-4 focus:ring-${theme.accent}-200`,
  inputRead: `mt-1 w-full rounded-2xl px-4 py-3 text-[15px] border border-white/70
              bg-white/85 text-slate-800 backdrop-blur-md`,
  select: `mt-1 w-full rounded-2xl px-4 py-3 text-[15px] border border-white/70
           bg-white/85 backdrop-blur-md
           focus:outline-none focus:ring-4 focus:ring-${theme.accent}-200`,

  // Paneles internos
  sectionSoft:
    "space-y-4 rounded-2xl p-4 md:p-5 border border-white/70 bg-white/80 backdrop-blur-md",

  // Botones
  btnGhost:
    "text-sm px-4 py-2.5 border rounded-xl hover:bg-white/70 inline-flex items-center gap-2 " +
    "border-white/70 text-slate-700 backdrop-blur-md",
  btnDanger:
    "text-sm px-4 py-2.5 border rounded-xl inline-flex items-center gap-2 " +
    "border-rose-200 text-rose-700 hover:bg-rose-50",
  btnPrimary:
    `w-full px-5 py-3 rounded-2xl bg-${theme.accent}-600 hover:bg-${theme.accent}-500
     text-white font-semibold disabled:opacity-60 inline-flex items-center justify-center gap-2`,

  // ===== TOAST (arriba a la derecha) =====
  toastWrap: "fixed top-4 right-4 z-[1000] pointer-events-none",
  toastBase:
    "pointer-events-auto rounded-xl shadow-lg border text-sm px-4 py-3 flex items-center gap-2 " +
    "backdrop-blur-md transition",
  toastOk:   "bg-emerald-50/95 text-emerald-700 border-emerald-200/90",
  toastErr:  "bg-rose-50/95 text-rose-700 border-rose-200/90",

  // Modal
  modalWrap: "fixed inset-0 bg-black/40 flex items-center justify-center z-[999] p-4 backdrop-blur-sm",
  modal: "bg-white/90 border border-white/80 rounded-3xl shadow-2xl max-w-md w-full p-6 md:p-7 backdrop-blur-md",
  modalTitle: "text-xl font-bold mb-2 text-slate-900",
  modalFoot: "mt-5 flex justify-end gap-2",

  // Selector con chips
  pillsWrap: "space-y-4",
  chip:
    `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm
     bg-${theme.brand}-50/90 border-${theme.brand}-200/80 hover:bg-${theme.brand}-100 text-${theme.brand}-800 backdrop-blur`,
  cardItem: "text-left rounded-2xl border px-4 py-3 transition border-white/70 backdrop-blur-md",
  cardItemSel: `bg-${theme.brand}-600 text-white border-${theme.brand}-600 hover:bg-${theme.brand}-500`,
  cardItemUnsel: "bg-white/85 hover:bg-white",

  // separador
  hr: "h-px bg-gradient-to-r from-transparent via-white/80 to-transparent my-2",
};

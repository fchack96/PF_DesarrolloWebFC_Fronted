// src/director/asignaciones/creargrado/GradosForm.jsx
import { AcademicCapIcon, BookOpenIcon } from "@heroicons/react/24/outline";
import { useRef } from "react";
import MultiSelect from "./MultiSelect";

export default function GradosForm({
  nombre,
  materiasSeleccionadas,   // string[]
  materiaOpts,             // [{value,label}]
  onNombreChange,
  onMateriasChange,
  onSubmit,
  saving,
}) {
  const limpiar = () => {
    onNombreChange("");
    onMateriasChange([]);
  };

  const count = materiasSeleccionadas?.length || 0;
  const bloqueado = !/\S/.test(nombre || "");

  // referencia a la cabecera del formulario
  const headerRef = useRef(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(e);
      }}
      className="relative rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden"
    >
      {/* Header dentro del card, con borde superior redondeado y overflow para que no se “salga” */}
      <div ref={headerRef} className="relative rounded-t-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-10" />
        <div className="px-6 sm:px-8 py-7 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Nuevo grado</h2>
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-slate-500">MATERIAS</span>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
              {count} seleccionada{count === 1 ? "" : "s"}
            </span>
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
      </div>

      {/* Body con más separación arriba para que no quede “pegado” al header */}
      <div className="p-6 sm:p-8 pt-8 grid gap-7">
        {/* Nombre del grado */}
        <div className="grid gap-3">
          <label htmlFor="grado-nombre" className="text-sm font-medium text-slate-700">
            Nombre del grado
          </label>
          <div className="relative">
            <AcademicCapIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              id="grado-nombre"
              name="gradoNombre"
              className="w-full rounded-2xl border border-slate-300 bg-white pl-10 pr-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition"
              placeholder="Primero Básico, Segundo Básico…"
              value={nombre}
              onChange={(e) => onNombreChange(e.target.value)}
              required
              autoComplete="organization-title"
            />
          </div>
        </div>

        {/* Materias */}
        <div className="grid gap-3">
          <label id="label-materias" className="text-sm font-medium text-slate-700">
            Materias
          </label>

          <div
            role="group"
            aria-labelledby="label-materias"
            className={`rounded-2xl border border-slate-300 p-2 transition ${
              bloqueado
                ? "opacity-60"
                : "focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-400"
            }`}
            title={
              bloqueado
                ? "Primero escribe un nombre de grado para habilitar las materias"
                : undefined
            }
          >
            {/* Encabezado del selector */}
            <div className="flex items-center gap-2 px-1 pb-2 border-b border-slate-200/70">
              <BookOpenIcon className="h-5 w-5 text-slate-400" />
              <span className="text-xs text-slate-500">
                Selecciona una o varias materias para este grado
              </span>
              <span className="ml-auto inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-700">
                {count} seleccionada{count === 1 ? "" : "s"}
              </span>
            </div>

            {/* Selector múltiple */}
            <div className="p-2">
              <MultiSelect
                options={materiaOpts}
                value={materiasSeleccionadas}
                onChange={onMateriasChange}
                placeholder={
                  bloqueado
                    ? "Escribe el nombre del grado para habilitar…"
                    : "Selecciona materias para este grado…"
                }
                disabled={bloqueado}
                ariaLabel="Selector de materias del grado"
                // al cerrar el panel, subir al header
                onClose={() => {
                  headerRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 sm:px-8 pb-7 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={limpiar}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
        >
          Limpiar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-200/30 hover:brightness-105 disabled:opacity-60 transition"
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}

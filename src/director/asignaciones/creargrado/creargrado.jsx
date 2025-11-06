// src/director/asignaciones/creargrado/CrearGrado.jsx
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import GradosCards from "./GradosCards.jsx";
import GradosForm from "./GradosForm.jsx";

import {
  actualizarGrado,
  crearGrado,
  eliminarGrado,
  listarGrados,
} from "../../../services/gradoService";
import { actualizarMateria, listarMaterias } from "../../../services/materiaService";

const idOf = (x) => x?._id || x?.id || x?.Id || (typeof x === "string" ? x : "");

export default function CrearGrado() {
  // Catálogo de materias
  const [materias, setMaterias] = useState([]);
  const materiaOpts = materias.map((m) => ({ value: idOf(m), label: m.nombre || "—" }));

  // Grados
  const [grados, setGrados] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Form crear
  const [gNombre, setGNombre] = useState("");
  const [gMaterias, setGMaterias] = useState([]); // ids
  const [saving, setSaving] = useState(false);

  // Modal eliminar
  const [confirm, setConfirm] = useState({ open: false, id: null, nombre: "" });

  const cargar = async () => {
    setCargando(true);
    try {
      const [M, G] = await Promise.all([listarMaterias(), listarGrados()]);
      setMaterias(Array.isArray(M) ? M : M?.data || []);
      setGrados(Array.isArray(G) ? G : G?.data || []);
    } catch (e) {
      toast.error(e.message || "Error cargando datos");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  // Crear (optimista + scroll al recién creado)
  const submitCrear = async (e) => {
    e.preventDefault();
    const nombre = gNombre.trim();
    if (!nombre) return toast.error("El nombre del grado es obligatorio.");

    const yaExiste = grados.some(
      (g) => (g.nombre || "").trim().toLowerCase() === nombre.toLowerCase()
    );
    if (yaExiste) return toast.error("El grado ya existe");

    setSaving(true);
    try {
      const nuevo = await crearGrado({ nombre, id_materias: gMaterias.filter(Boolean) });
      const inserted = nuevo?.data || nuevo;
      const newId = idOf(inserted);

      setGrados((prev) => [...prev, { ...(inserted || { nombre, id_materias: gMaterias.filter(Boolean) }) }]);

      setGNombre("");
      setGMaterias([]);
      toast.success("Grado creado");

      if (newId) {
        requestAnimationFrame(() => {
          const el = document.getElementById(`grado-${newId}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("ring-2", "ring-fuchsia-400", "ring-offset-2");
            setTimeout(() => {
              el.classList.remove("ring-2", "ring-fuchsia-400", "ring-offset-2");
            }, 1600);
          }
        });
      }
    } catch (e) {
      toast.error(e.message || "No se pudo crear el grado");
    } finally {
      setSaving(false);
    }
  };

  // Renombrar grado (optimista)
  const onUpdateName = async (id, nuevo) => {
    const nombre = (nuevo || "").trim();
    if (!nombre) return toast.error("El nombre no puede estar vacío");

    const yaExiste = grados.some(
      (g) => idOf(g) !== id && (g.nombre || "").trim().toLowerCase() === nombre.toLowerCase()
    );
    if (yaExiste) return toast.error("El grado ya existe");

    const prev = grados;
    setGrados((gs) => gs.map((g) => (idOf(g) === id ? { ...g, nombre } : g)));
    try {
      await actualizarGrado(id, { nombre });
      toast.success("Nombre actualizado");
    } catch (e) {
      setGrados(prev);
      toast.error(e.message || "No se pudo actualizar");
    }
  };

  // Quitar materia (optimista)
  const onRemoveMateria = async (idGrado, idMateria) => {
    const prev = grados;
    setGrados((gs) =>
      gs.map((g) =>
        idOf(g) === idGrado
          ? {
              ...g,
              id_materias: (g.id_materias || [])
                .map(idOf)
                .filter(Boolean)
                .filter((m) => m !== idMateria),
            }
          : g
      )
    );

    try {
      const gPrev = prev.find((x) => idOf(x) === idGrado);
      const nuevos = (gPrev?.id_materias || [])
        .map(idOf)
        .filter(Boolean)
        .filter((m) => m !== idMateria);
      await actualizarGrado(idGrado, { id_materias: nuevos });
      toast.success("Materia quitada del grado");
    } catch (e) {
      setGrados(prev);
      toast.error(e.message || "No se pudo quitar la materia");
    }
  };

  // Agregar materias (optimista)
  const onAddMaterias = async (idGrado, idsNuevas) => {
    const nuevas = (idsNuevas || []).map(String).filter(Boolean);
    if (!nuevas.length) return;

    const prev = grados;
    setGrados((gs) =>
      gs.map((g) => {
        if (idOf(g) !== idGrado) return g;
        const actuales = (g.id_materias || []).map(idOf).filter(Boolean);
        const set = new Set([...actuales, ...nuevas]);
        return { ...g, id_materias: Array.from(set) };
      })
    );

    try {
      const gPrev = prev.find((x) => idOf(x) === idGrado);
      const actuales = (gPrev?.id_materias || []).map(idOf).filter(Boolean);
      const set = new Set([...actuales, ...nuevas]);
      await actualizarGrado(idGrado, { id_materias: Array.from(set) });
      toast.success("Materias agregadas");
    } catch (e) {
      setGrados(prev);
      toast.error(e.message || "No se pudieron agregar las materias");
    }
  };

  // Renombrar materia global
  const onRenameMateria = async (idMateria, nombreNuevo) => {
    const nombre = (nombreNuevo || "").trim();
    if (!nombre) return;

    const prevM = materias;
    const prevG = grados;

    setMaterias((ms) => ms.map((m) => (idOf(m) === idMateria ? { ...m, nombre } : m)));
    setGrados((gs) =>
      gs.map((g) => ({
        ...g,
        id_materias: (g.id_materias || []).map((x) =>
          typeof x === "string" ? x : idOf(x) === idMateria ? { ...x, nombre } : x
        ),
      }))
    );

    try {
      await actualizarMateria(idMateria, { nombre });
      toast.success("Materia actualizada");
    } catch (e) {
      setMaterias(prevM);
      setGrados(prevG);
      toast.error(e.message || "No se pudo actualizar la materia");
    }
  };

  // Eliminar grado (open modal)
  const onAskDelete = (g) =>
    setConfirm({ open: true, id: idOf(g), nombre: g.nombre || "este grado" });

  const eliminarConfirmado = async () => {
    const prev = grados;
    setGrados((gs) => gs.filter((g) => idOf(g) !== confirm.id));
    try {
      await eliminarGrado(confirm.id);
      toast.success("Grado eliminado");
    } catch (e) {
      setGrados(prev);
      toast.error(e.message || "No se pudo eliminar");
    } finally {
      setConfirm({ open: false, id: null, nombre: "" });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Header con más espacio inferior */}
      <div className="pt-1 mb-8 md:mb-10">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">
          Grados
        </h1>
      </div>

      {/* Form crear */}
      <GradosForm
        nombre={gNombre}
        materiasSeleccionadas={gMaterias}
        materiaOpts={materiaOpts}
        onNombreChange={setGNombre}
        onMateriasChange={setGMaterias}
        onSubmit={submitCrear}
        saving={saving}
      />

      {/* Tarjetas */}
      {cargando ? (
        <div className="text-sm text-slate-500">Cargando…</div>
      ) : (
        <GradosCards
          grados={grados}
          materias={materias}
          onAskDelete={onAskDelete}
          onUpdateName={onUpdateName}
          onRemoveMateria={onRemoveMateria}
          onAddMaterias={onAddMaterias}
          onRenameMateria={onRenameMateria}
        />
      )}

      {/* Modal eliminar — PORTAL + blindaje de color */}
      {confirm.open &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] grid place-items-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setConfirm({ open: false, id: null, nombre: "" })}
          >
            <style>{`
              .g-modal, .g-modal * {
                color: #0B1220 !important;
                -webkit-text-fill-color: #0B1220 !important;
                text-shadow: none !important;
                mix-blend-mode: normal !important;
              }
              .g-modal .g-danger, .g-modal .g-danger * {
                color: #FFFFFF !important;
                -webkit-text-fill-color: #FFFFFF !important;
              }
            `}</style>

            <div
              className="g-modal w-full max-w-md rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <h3 className="text-lg font-semibold">¿Eliminar grado?</h3>
                <p className="mt-2 text-sm break-words whitespace-normal hyphens-auto">
                  ¿Estás seguro de eliminar{" "}
                  <span className="font-medium">“{confirm.nombre}”</span>? Esta acción no se puede
                  deshacer.
                </p>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50"
                  onClick={() => setConfirm({ open: false, id: null, nombre: "" })}
                  autoFocus
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="g-danger px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700"
                  onClick={eliminarConfirmado}
                >
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

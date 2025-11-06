import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusCircleIcon,
  TrashIcon,
  UsersIcon,
} from "@heroicons/react/24/solid";
import { cls } from "./crearusuariostyles";
import MultiSelectChips from "./MultiSelectChips";
import { useCrearUsuario } from "./useCrearUsuario";

export default function CrearUsuario() {
  const {
    form, setForm,
    roles, grados,
    alumno, setAlumno,
    asignaciones, setAsignaciones,
    materiasPorGrado,
    loading, msg, setMsg,
    modal, setModal,
    esAlumno, esMaestro,
    correoPreview,
    hydrateMateriasDeGrado, cambiarAsignacion, agregarGrado, eliminarGrado, submit,
  } = useCrearUsuario();

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };
  const onChangeAlumno = (e) => {
    const { name, value } = e.target;
    setAlumno((s) => ({ ...s, [name]: value }));
  };

  // === NUEVO: grados ya usados en las asignaciones ===
  const gradosSeleccionados = new Set(asignaciones.map(a => a.id_grado).filter(Boolean));
  const puedeAgregarGrado = (grados?.length ?? 0) > gradosSeleccionados.size;

  return (
    <div className={cls.page}>
      {/* ===== TOAST fijo arriba derecha ===== */}
      {msg && (
        <div className={cls.toastWrap}>
          <div className={`${cls.toastBase} ${msg.startsWith("✅") ? cls.toastOk : cls.toastErr}`}>
            {msg.startsWith("✅") ? (
              <CheckCircleIcon className="h-5 w-5" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5" />
            )}
            <span>{msg.replace(/^✅\s?/, "")}</span>
          </div>
        </div>
      )}

      <h1 className={cls.title}>
        <UsersIcon className="h-8 w-8 text-indigo-600" />
        Agregar Usuario
      </h1>

      <form onSubmit={submit} className={cls.card}>
        <h2 className={cls.sectionTitle}>Datos generales</h2>
        <div className={cls.hr} />

        <div className={cls.grid2}>
          <div>
            <label className={cls.label}>Nombre</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              className={cls.input}
              placeholder="Ej. Juan Carlos"
              required
            />
          </div>
          <div>
            <label className={cls.label}>Apellido</label>
            <input
              type="text"
              name="apellido"
              value={form.apellido}
              onChange={onChange}
              className={cls.input}
              placeholder="Ej. López Pérez"
              required
            />
          </div>
        </div>

        {/* Correo institucional: en vivo */}
        <div>
          <label className={cls.label}>Correo institucional</label>
          <input
            type="text"
            value={correoPreview}
            placeholder="ejemplo@laspozas.ineb.gt"
            readOnly
            className={cls.inputRead}
          />
        </div>

        <div>
          <label className={cls.label}>Rol</label>
          <select
            name="id_rol"
            value={form.id_rol}
            onChange={(e) => {
              onChange(e);
              setAlumno({ id_grado: "" });
              setAsignaciones([{ id_grado: "", todasMaterias: false, materiasIds: [] }]);
              setMsg("");
            }}
            className={cls.select}
            required
          >
            <option value="">Seleccione…</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.nombre}</option>
            ))}
          </select>
        </div>

        {/* ALUMNO */}
        {esAlumno && (
          <>
            <h2 className={cls.sectionTitle}>Datos de Alumno</h2>
            <div className={cls.hr} />
            <div className={cls.sectionSoft}>
              <label className={cls.label}>Grado</label>
              <select
                name="id_grado"
                value={alumno.id_grado}
                onChange={onChangeAlumno}
                className={cls.select}
                required
              >
                <option value="">Seleccione un grado…</option>
                {grados.map((g) => (
                  <option key={g._id ?? g.id} value={g._id ?? g.id}>
                    {g.nombre}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* MAESTRO */}
        {esMaestro && (
          <>
            <h2 className={cls.sectionTitle}>Configuración de Maestro</h2>
            <div className={cls.hr} />

            <div className="space-y-5">
              {asignaciones.map((a, idx) => {
                const gradoId = a.id_grado;
                const materias = materiasPorGrado[gradoId] || [];

                // === NUEVO: grados disponibles por fila ===
                const gradosDisponibles = grados.filter((g) => {
                  const gid = g._id ?? g.id;
                  return !gradosSeleccionados.has(gid) || gid === gradoId;
                });

                return (
                  <div key={idx} className={cls.sectionSoft}>
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <label className={cls.label}>Grado</label>
                        <select
                          value={gradoId}
                          onChange={async (e) => {
                            const gid = e.target.value;
                            await cambiarAsignacion(idx, { id_grado: gid });
                            if (gid && !a.todasMaterias) await hydrateMateriasDeGrado(gid);
                          }}
                          className={cls.select}
                          required
                        >
                          <option value="">Seleccione un grado…</option>
                          {gradosDisponibles.map((g) => (
                            <option key={g._id ?? g.id} value={g._id ?? g.id}>
                              {g.nombre}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button type="button" onClick={() => eliminarGrado(idx)} className={cls.btnDanger}>
                        <TrashIcon className="h-5 w-5" />
                        Eliminar
                      </button>
                    </div>

                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={a.todasMaterias}
                        onChange={async (e) => {
                          const checked = e.target.checked;
                          await cambiarAsignacion(idx, { todasMaterias: checked });
                          if (!checked && gradoId) await hydrateMateriasDeGrado(gradoId);
                        }}
                        className="h-4 w-4"
                      />
                      <span className="text-sm font-medium">Imparte todas las materias</span>
                    </label>

                    {!a.todasMaterias && gradoId && (
                      <div className={cls.pillsWrap}>
                        <label className={cls.label}>Materias del grado</label>
                        <MultiSelectChips
                          options={materias}
                          value={a.materiasIds || []}
                          onChange={(seleccion) => {
                            cambiarAsignacion(idx, { materiasIds: seleccion });
                          }}
                          placeholder="Buscar materia…"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={agregarGrado}
                className={cls.btnGhost}
                disabled={!puedeAgregarGrado}
                title={!puedeAgregarGrado ? "Ya seleccionaste todos los grados" : ""}
              >
                <PlusCircleIcon className="h-5 w-5 text-indigo-600" />
                Agregar otro grado
              </button>
            </div>
          </>
        )}

        <div className="pt-2">
          <button disabled={loading} className={cls.btnPrimary}>
            {loading ? "Procesando..." : "Guardar"}
          </button>
        </div>
      </form>

      {/* MODAL */}
      {modal.open && (
        <div className={cls.modalWrap}>
          <div className={cls.modal}>
            <h3 className={cls.modalTitle}>Usuario creado</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-slate-700">Correo:</span>
                <span className="font-semibold break-all">{modal.correo}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-700">Contraseña:</span>
                <span className="font-semibold">{modal.contrasena}</span>
              </div>
            </div>
            <div className={cls.modalFoot}>
              <button className={cls.btnGhost} onClick={() => setModal({ open: false, correo: "", contrasena: "" })}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

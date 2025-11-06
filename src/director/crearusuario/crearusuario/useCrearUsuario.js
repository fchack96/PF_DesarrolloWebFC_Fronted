import { useEffect, useMemo, useState } from "react";
import { crearEstudiante } from "../../../services/estudianteService";
import { getGradoById, listarGrados } from "../../../services/gradoService";
import { crearMaestro } from "../../../services/maestroService";
import { getRolById, listRoles } from "../../../services/rolesService";
import { EMAIL_DOMAIN } from "./crearusuariostyles";

function firstToken(str = "") {
  return String(str)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim()
    .split(/\s+/)[0]
    .replace(/[^a-z0-9]/g, "");
}
const isHex24 = (v) => /^[a-f0-9]{24}$/i.test(String(v || ""));

export function useCrearUsuario() {
  const [form, setForm] = useState({ nombre: "", apellido: "", id_rol: "" });
  const [alumno, setAlumno] = useState({ id_grado: "" });
  const [asignaciones, setAsignaciones] = useState([{ id_grado: "", todasMaterias: false, materiasIds: [] }]);

  const [roles, setRoles] = useState([]);
  const [grados, setGrados] = useState([]);
  const [materiasPorGrado, setMateriasPorGrado] = useState({});

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [modal, setModal] = useState({ open: false, correo: "", contrasena: "" });

  // 🔔 Ocultar toast automáticamente
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 3500);
    return () => clearTimeout(t);
  }, [msg]);

  // Cargar roles
  useEffect(() => {
    (async () => {
      try {
        const r = await listRoles();
        const base = (Array.isArray(r) ? r : r?.data || []).map((x) => ({
          id: x.id ?? x._id ?? x.Id ?? x.nombre,
          nombre: x.nombre ?? x.name ?? String(x.id ?? x._id ?? x.Id ?? x.nombre),
        }));
        const filtrados = base.filter((r) => /^(alumno|maestro)$/i.test(r.nombre));
        setRoles(filtrados);
      } catch (e) {
        setMsg(`❌ ${e.message || "No se pudieron cargar los roles"}`);
      }
    })();
  }, []);

  // Cargar grados
  useEffect(() => {
    (async () => {
      try {
        const g = await listarGrados();
        setGrados(Array.isArray(g) ? g : g?.data || []);
      } catch (e) {
        setMsg((m) => m || `❌ ${e.message || "No se pudieron cargar los grados"}`);
      }
    })();
  }, []);

  const rolSel = useMemo(() => roles.find((r) => r.id === form.id_rol) || null, [roles, form.id_rol]);
  const esAlumno = (rolSel?.nombre || "").toLowerCase() === "alumno";
  const esMaestro = (rolSel?.nombre || "").toLowerCase() === "maestro";

  // Correo preview (solo visual)
  const correoPreview = useMemo(() => {
    const p = firstToken(form.nombre);
    const a = firstToken(form.apellido);
    if (!p && !a) return "";
    if (p && !a) return `${p}@${EMAIL_DOMAIN}`;
    if (!p && a) return `${a}@${EMAIL_DOMAIN}`;
    return `${p}.${a}@${EMAIL_DOMAIN}`;
  }, [form.nombre, form.apellido]);

  // --- Cache de materias por grado ---
  const hydrateMateriasDeGrado = async (gradoId) => {
    if (!gradoId) return [];
    try {
      if (materiasPorGrado[gradoId]) return materiasPorGrado[gradoId];
      const g = await getGradoById(gradoId);
      const mats = Array.isArray(g?.id_materias) ? g.id_materias : [];
      setMateriasPorGrado((prev) => ({ ...prev, [gradoId]: mats }));
      return mats;
    } catch (e) {
      setMsg(`❌ ${e.message || "No se pudieron cargar las materias del grado"}`);
      return [];
    }
  };

  const cambiarAsignacion = async (idx, patch) => {
    setAsignaciones((arr) => {
      const next = [...arr];
      next[idx] = { ...next[idx], ...patch };
      if (patch.todasMaterias === true) next[idx].materiasIds = [];
      if (Object.prototype.hasOwnProperty.call(patch, "id_grado")) next[idx].materiasIds = [];
      return next;
    });

    if (Object.prototype.hasOwnProperty.call(patch, "id_grado")) {
      const gradoId = patch.id_grado;
      const current = asignaciones[idx] || {};
      const todas = patch.todasMaterias ?? current.todasMaterias ?? false;
      if (gradoId && !todas) await hydrateMateriasDeGrado(gradoId);
    }
  };

  const agregarGrado = () => setAsignaciones((arr) => [...arr, { id_grado: "", todasMaterias: false, materiasIds: [] }]);
  const eliminarGrado = (idx) => setAsignaciones((arr) => arr.filter((_, i) => i !== idx));

  // --- Validación y submit ---
  const validar = () => {
    if (!form.nombre.trim()) return "El nombre es obligatorio.";
    if (!form.apellido.trim()) return "El apellido es obligatorio.";
    if (!form.id_rol) return "Selecciona un rol.";
    if (esAlumno && !alumno.id_grado) return "Selecciona el grado del alumno.";
    if (esMaestro) {
      if (!asignaciones.length) return "Agrega al menos un grado.";
      for (const a of asignaciones) {
        if (!a.id_grado) return "Hay una asignación sin grado.";
        if (!a.todasMaterias && (!a.materiasIds || a.materiasIds.length === 0))
          return "Selecciona materias o marca 'Imparte todas las materias'.";
      }
    }
    return "";
  };

  // Solo valida existencia de rol/grado (correo lo maneja el backend)
  async function diagnosticoAlumno({ id_grado, id_rol }) {
    if (!isHex24(id_rol)) return "Rol inválido. Vuelve a seleccionarlo.";
    if (!isHex24(id_grado)) return "Grado inválido. Vuelve a seleccionarlo.";
    try { await getRolById(id_rol); } catch { return "El rol seleccionado no existe."; }
    try { await getGradoById(id_grado); } catch { return "El grado seleccionado no existe."; }
    return "";
  }

  const submit = async (e) => {
    e?.preventDefault?.();
    if (loading) return;
    setMsg("");
    const err = validar();
    if (err) return setMsg(`❌ ${err}`);

    setLoading(true);
    try {
      // ✅ Ya no mandamos "correo" desde el front: lo genera el backend (normaliza + sufijo)
      const base = {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        id_rol: form.id_rol,
      };

      if (esAlumno) {
        const payload = { ...base, id_grado: alumno.id_grado };
        const diag = await diagnosticoAlumno({ id_grado: alumno.id_grado, id_rol: form.id_rol });
        if (diag) { setLoading(false); return setMsg(`❌ ${diag}`); }

        const resp = await crearEstudiante(payload);

        const correo = resp?.correo ?? resp?.credenciales?.correo ?? resp?.data?.correo ?? "";
        const contrasena = resp?.contrasena ?? resp?.credenciales?.contrasena ?? resp?.data?.contrasena ?? "";
        if (correo && contrasena) setModal({ open: true, correo, contrasena });
        else setMsg("✅ Alumno creado correctamente.");
      } else if (esMaestro) {
        const grado_materias = asignaciones.map((a) =>
          a.todasMaterias
            ? { id_grado: a.id_grado, grado_completo: true }
            : { id_grado: a.id_grado, grado_completo: false, id_materia: a.materiasIds }
        );

        const resp = await crearMaestro({ ...base, grado_materias });

        const correo = resp?.correo ?? resp?.credenciales?.correo ?? resp?.data?.correo ?? "";
        const contrasena = resp?.contrasena ?? resp?.credenciales?.contrasena ?? resp?.data?.contrasena ?? "";
        if (correo && contrasena) setModal({ open: true, correo, contrasena });
        else setMsg("✅ Maestro creado correctamente.");
      } else {
        throw new Error("Rol no soportado en esta vista.");
      }

      // reset
      setForm({ nombre: "", apellido: "", id_rol: "" });
      setAlumno({ id_grado: "" });
      setAsignaciones([{ id_grado: "", todasMaterias: false, materiasIds: [] }]);
      setMsg((m) => m || "✅ Usuario creado correctamente");
    } catch (e2) {
      console.error("Crear usuario error:", e2);
      setMsg(`❌ ${e2.message || "Error al crear usuario"}`);
    } finally {
      setLoading(false);
    }
  };

  return {
    form, setForm, roles, grados,
    alumno, setAlumno,
    asignaciones, setAsignaciones,
    materiasPorGrado,
    loading, msg, setMsg,
    modal, setModal,
    esAlumno, esMaestro,
    // mantenemos el preview solo visual
    correoGenerado: correoPreview,
    correoPreview,
    hydrateMateriasDeGrado, cambiarAsignacion, agregarGrado, eliminarGrado, submit,
  };
}

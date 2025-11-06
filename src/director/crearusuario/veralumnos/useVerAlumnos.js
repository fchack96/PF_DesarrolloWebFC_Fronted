// useVerAlumnos.js
import { useEffect, useMemo, useState } from "react";
import { getRole } from "../../../services/authService";
import {
  activarEstudiante,
  actualizarEstudiante,
  eliminarEstudiante,
  getEstudianteByUsuarioId,
  listarEstudiantes,
} from "../../../services/estudianteService";
import { listarGrados } from "../../../services/gradoService";
import { actualizarUsuario, listarUsuarios } from "../../../services/usuariosService";

/* ===== helpers ===== */
function normalizeRole(r) {
  if (!r) return "";
  const v = String(r).toLowerCase().trim();
  if (["alumno", "maestro", "director"].includes(v)) return v;
  if (["student", "estudiante"].includes(v)) return "alumno";
  if (["teacher", "profesor", "docente"].includes(v)) return "maestro";
  if (["admin", "director(a)"].includes(v)) return "director";
  return "";
}
function getRoleFromUser(u) {
  const cands = [
    u?.role, u?.rol, u?.rol?.nombre, u?.rol?.name, u?.rol?.tipo,
    u?.id_rol, u?.id_rol?.nombre, u?.id_rol?.name, u?.id_rol?.tipo,
    Array.isArray(u?.roles) ? u.roles[0] : undefined, u?.tipo, u?.perfil,
  ].filter(Boolean);
  for (const c of cands) {
    const n = normalizeRole(c);
    if (n) return n;
  }
  return "";
}
const idOf = (v) => (v && typeof v === "object" ? (v._id || v.id || "") : (v ? String(v) : ""));
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

/* ===== hook principal ===== */
export default function useVerAlumnos() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [alumnos, setAlumnos] = useState([]);
  const [alumnosLastOk, setAlumnosLastOk] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [grados, setGrados] = useState([]);

  // Rol actual (para lógica de maestro)
  const [role] = useState(getRole() || "");

  // Para maestros, forzamos ver solo activos. Para otros, conmutable.
  const [verActivos, setVerActivos] = useState(true);

  const [search, setSearch] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [edit, setEdit] = useState({
    _id: "", id_usuario: "", nombre: "", apellido: "",
    id_grado: "", activo: true, correo: "", prevActivo: true,
  });

  // autocierre toasts
  useEffect(() => { if (!ok) return; const t = setTimeout(()=>setOk(""),3000); return ()=>clearTimeout(t); }, [ok]);
  useEffect(() => { if (!err) return; const t = setTimeout(()=>setErr(""),3000); return ()=>clearTimeout(t); }, [err]);

  // mapas
  const usuariosById = useMemo(() => {
    const m = new Map();
    (usuarios || []).forEach((u) => m.set(String(u?._id || u?.id), u));
    return m;
  }, [usuarios]);

  const gradosById = useMemo(() => {
    const m = new Map();
    (grados || []).forEach((g) => m.set(String(g?._id || g?.id), g?.nombre || ""));
    return m;
  }, [grados]);

  // helpers de alumno
  const getUsuarioIdFromAlumno = (a) =>
    String(a?.id_usuario?._id || a?.id_usuario || a?.usuario?._id || a?.usuarioId || "");

  const getUsuarioFromAlumno = (a) => usuariosById.get(getUsuarioIdFromAlumno(a));

  const getActivoFromAlumno = (a) => {
    const u = getUsuarioFromAlumno(a);
    if (typeof u?.activo === "boolean") return u.activo;
    if (typeof a?.activo === "boolean") return a.activo;
    return true;
  };

  const getCorreoFromAlumno = (a) => {
    const u = getUsuarioFromAlumno(a);
    return u?.correo || a?.correo || "—";
  };

  // ===== carga catálogos base =====
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true); setErr(""); setOk("");
        const [gs, us] = await Promise.all([
          listarGrados().catch(() => []),
          listarUsuarios().catch(() => []),
        ]);
        if (!mounted) return;
        setGrados(Array.isArray(gs) ? gs : []);
        setUsuarios(Array.isArray(us) ? us : []);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // ===== carga alumnos dependiente de verActivos (usa ?activo=) =====
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true); setErr("");
        const ests = await listarEstudiantes(verActivos); // <-- filtra por backend
        if (!mounted) return;
        setAlumnos(Array.isArray(ests) ? ests : []);
        setAlumnosLastOk(Array.isArray(ests) ? ests : []);
      } catch {
        // Fallback: intenta reconstruir desde usuarios
        try {
          const alumnosUsers = (usuarios || []).filter((u) => getRoleFromUser(u) === "alumno");
          const detalles = await Promise.all(
            alumnosUsers.map(async (u) => {
              try {
                const e = await getEstudianteByUsuarioId(u._id || u.id, verActivos);
                return e ? { ...e, id_usuario: u._id || u.id, id_grado: idOf(e?.id_grado) } : null;
              } catch { return null; }
            })
          );
          const compact = detalles.filter(Boolean);
          setErr("No se pudieron cargar estudiantes (500). Mostrando último estado.");
          const final = alumnosLastOk.length ? alumnosLastOk : compact;
          setAlumnos(final);
          if (!alumnosLastOk.length) setAlumnosLastOk(final);
        } catch {
          setErr("No se pudieron cargar estudiantes.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verActivos]);

  // ===== contadores reales (siempre correctos) =====
  const [activosCount, setActivosCount] = useState(0);
  const [inactivosCount, setInactivosCount] = useState(0);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [act, ina] = await Promise.all([
          listarEstudiantes(true).catch(() => []),
          listarEstudiantes(false).catch(() => []),
        ]);
        if (!alive) return;
        setActivosCount(Array.isArray(act) ? act.length : 0);
        setInactivosCount(Array.isArray(ina) ? ina.length : 0);
      } catch {
        // silencioso
      }
    })();
    return () => { alive = false; };
  }, [verActivos, alumnos]); // refresca contadores cuando cambia vista o lista

  // nombre del grado (populado o id)
  function gradoNameFromAlumno(a) {
    const g = a?.id_grado ?? a?.grado ?? a?.grado_id;
    if (!g) return "—";
    if (typeof g === "object") {
      return g?.nombre || gradosById.get(String(g?._id || g?.id || "")) || "—";
    }
    return gradosById.get(String(g)) || "—";
  }

  function openEdit(a) {
    setOk(""); setErr("");
    const u = getUsuarioFromAlumno(a) || {};
    const currentId = idOf(a?.id_grado);
    const firstGradeId = grados.length ? (grados[0]?._id || grados[0]?.id || "") : "";
    const effectiveId = currentId || firstGradeId;
    const activo = getActivoFromAlumno(a);

    setEdit({
      _id: a?._id || a?.id || "",
      id_usuario: getUsuarioIdFromAlumno(a) || u?._id || u?.id || "",
      nombre: a?.nombre || "",
      apellido: a?.apellido || "",
      id_grado: effectiveId,
      activo,
      prevActivo: !!activo,    // guardamos el estado previo
      correo: u?.correo || a?.correo || "",
    });
    setEditOpen(true);
  }

  async function onSave(e) {
    e?.preventDefault?.();
    try {
      setOk(""); setErr("");
      if (!edit._id) throw new Error("ID de estudiante inválido");
      if (!edit.id_usuario) throw new Error("ID de usuario no encontrado");

      // Si estaba INACTIVO, SOLO se permite activar
      if (edit.prevActivo === false) {
        if (edit.activo === true) {
          await actualizarUsuario(edit.id_usuario, { activo: true });
          await refreshAll(); // recarga usuarios + alumnos (respecto a verActivos)
          setOk("Alumno activado correctamente.");
          setEditOpen(false);
        } else {
          setErr("Sin cambios. El alumno continúa inactivo.");
        }
        return;
      }

      // Si estaba ACTIVO, se permite editar todo (incluye poder inactivar)
      await actualizarEstudiante(edit._id, {
        nombre: edit.nombre,
        apellido: edit.apellido,
        id_grado: idOf(edit.id_grado),
      });

      await actualizarUsuario(edit.id_usuario, { activo: !!edit.activo });

      await refreshAll(); // recarga listas
      setOk("Estudiante actualizado correctamente.");
      setEditOpen(false);
    } catch (e2) {
      setErr(String(e2?.message || "No se pudo actualizar"));
    }
  }

  // ========= BUSCADOR + ORDENAMIENTO =========
  const verSoloActivos = role === "maestro" ? true : verActivos;

  const alumnosFiltradosPorEstado = useMemo(() => {
    return (alumnos || []).filter((a) => (verSoloActivos ? getActivoFromAlumno(a) : !getActivoFromAlumno(a)));
  }, [alumnos, usuariosById, verSoloActivos]);

  const alumnosFiltrados = useMemo(() => {
    const q = norm(search);
    if (!q) return alumnosFiltradosPorEstado;
    return alumnosFiltradosPorEstado.filter((a) => {
      const nombre = norm(a?.nombre);
      const apellido = norm(a?.apellido);
      const correo = norm(getCorreoFromAlumno(a));
      const grado = norm(gradoNameFromAlumno(a));
      return (
        nombre.includes(q) ||
        apellido.includes(q) ||
        correo.includes(q) ||
        grado.includes(q)
      );
    });
  }, [alumnosFiltradosPorEstado, search]);

  const alumnosOrdenadosFiltrados = useMemo(() => {
    const arr = [...alumnosFiltrados];
    arr.sort((a, b) => {
      const aApe = norm(a?.apellido);
      const bApe = norm(b?.apellido);
      if (aApe !== bApe) return aApe.localeCompare(bApe, "es");
      const aNom = norm(a?.nombre);
      const bNom = norm(b?.nombre);
      if (aNom !== bNom) return aNom.localeCompare(bNom, "es");
      const aCor = norm(getCorreoFromAlumno(a));
      const bCor = norm(getCorreoFromAlumno(b));
      return aCor.localeCompare(bCor, "es");
    });
    return arr;
  }, [alumnosFiltrados]);

  // 🔄 REFRESH unificado: recarga usuarios + estudiantes (respecto a verActivos)
  async function refreshAll() {
    try {
      const [us, ests, act, ina] = await Promise.all([
        listarUsuarios().catch(() => []),
        listarEstudiantes(verActivos).catch(() => []),
        listarEstudiantes(true).catch(() => []),
        listarEstudiantes(false).catch(() => []),
      ]);
      setUsuarios(Array.isArray(us) ? us : []);
      setAlumnos(Array.isArray(ests) ? ests : []);
      setAlumnosLastOk(Array.isArray(ests) ? ests : []);
      setActivosCount(Array.isArray(act) ? act.length : 0);
      setInactivosCount(Array.isArray(ina) ? ina.length : 0);
    } catch {
      // silencioso
    }
  }

  /* ===== acciones fila: activar / eliminar (lógica o permanente) ===== */
  async function onActivate(alumno) {
    const id = String(alumno?._id || alumno?.id || "");
    if (!id) return;
    try {
      const resp = await activarEstudiante(id); // service ya mapea mensaje
      // Si estoy en vista de inactivos, lo saco optimistamente
      if (!verActivos) {
        setAlumnos((prev) => prev.filter((a) => String(a?._id || a?.id) !== id));
      }
      await refreshAll();
      setOk(resp?.message || "Alumno reactivado correctamente.");
    } catch (e) {
      setErr(String(e?.message || "No se pudo reactivar"));
    }
  }

  async function onRemove(alumno) {
    const id = String(alumno?._id || alumno?.id || "");
    if (!id) return;
    try {
      const resp = await eliminarEstudiante(id); // { message: ... } mapeado en service
      const msg = resp?.message || "Operación realizada.";

      // Optimista: si estoy viendo ACTIVOS, sácalo de la lista; si estoy en INACTIVOS y fue permanente, también.
      setAlumnos((prev) => prev.filter((a) => String(a?._id || a?.id) !== id));

      await refreshAll();
      setOk(msg);
    } catch (e) {
      setErr(String(e?.message || "No se pudo eliminar"));
    }
  }

  return {
    // estado base / toasts
    loading, ok, err, setOk, setErr,

    // rol
    role,

    // datos
    alumnos, setAlumnos,
    alumnosOrdenadosFiltrados,

    // contadores y filtros
    activosCount, inactivosCount, verActivos, setVerActivos,

    // búsqueda
    search, setSearch,

    // maps y helpers de render
    grados, gradoNameFromAlumno, getCorreoFromAlumno, getActivoFromAlumno,

    // edición
    editOpen, setEditOpen, edit, setEdit, openEdit, onSave,

    // acciones fila (llámalas desde la UI; el confirm visual queda en la pantalla)
    onRemove, onActivate,

    // 🔄 refresh unificado
    refreshAll,
  };
}

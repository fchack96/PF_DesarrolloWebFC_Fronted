// src/director/maestros/useVerMaestros.js
import { useEffect, useMemo, useState } from "react";
import { listarGrados } from "../../../services/gradoService";
import {
  activarMaestro,
  actualizarMaestro,
  eliminarMaestro,
  listarMaestros,
} from "../../../services/maestroService";
import {
  actualizarUsuario,
  getUsuarioById,
  listarUsuarios,
} from "../../../services/usuariosService";

/* ============== helpers base ============== */
const sid = (v) =>
  v && typeof v === "object" ? String(v._id || v.id) : v ? String(v) : "";

const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

function inferUserActive(userLike) {
  if (!userLike) return null;
  if (typeof userLike.activo === "boolean") return userLike.activo;
  if (typeof userLike.is_active === "boolean") return userLike.is_active;
  if (typeof userLike.enabled === "boolean") return userLike.enabled;
  if (typeof userLike.habilitado === "boolean") return userLike.habilitado;
  if (typeof userLike.estado === "string") return userLike.estado.toLowerCase() === "activo";
  if (typeof userLike.status === "string") return userLike.status.toLowerCase() === "active";
  return null;
}

function buildActivePatch(currentUserObj, nextBool) {
  const base = { activo: nextBool };
  if (currentUserObj && "is_active" in currentUserObj) base.is_active = nextBool;
  if (currentUserObj && "enabled" in currentUserObj) base.enabled = nextBool;
  if (currentUserObj && "habilitado" in currentUserObj) base.habilitado = nextBool;
  if (currentUserObj && "estado" in currentUserObj) base.estado = nextBool ? "activo" : "inactivo";
  if (currentUserObj && "status" in currentUserObj) base.status = nextBool ? "active" : "inactive";
  return base;
}

function getPrimerGradoId(m) {
  const arr = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
  for (const it of arr) {
    const gid = sid(it?.id_grado);
    if (gid) return gid;
  }
  return "";
}

/* ============== hook principal ============== */
export default function useVerMaestros() {
  const [loading, setLoading] = useState(true);
  const [ok, setOk] = useState("");
  const [err, setErr] = useState("");

  const [maestros, setMaestros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [grados, setGrados] = useState([]); // catálogo (grados + sus materias)

  const [verActivos, setVerActivos] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedGradoId, setSelectedGradoId] = useState("");

  // Modal edición
  const [editOpen, setEditOpen] = useState(false);
  const [edit, setEdit] = useState({
    _id: "", id_usuario: "", nombre: "", apellido: "", correo: "", activo: true,
  });

  // Snapshot de asignaciones originales (para fusionar al guardar cuando se edita por grado)
  const [editBaseGM, setEditBaseGM] = useState([]); // [{id_grado, grado_completo, id_materia:[ids]}]

  // Asignaciones UI: [{ id_grado, materias: [ids] }]
  const [asignacionesUI, setAsignacionesUI] = useState([]);
  const [modalGradoId, setModalGradoId] = useState("");
  const [materiaSearch, setMateriaSearch] = useState("");

  // Confirm dialog (no window.confirm)
  const [confirm, setConfirm] = useState({ open: false, text: "", onAccept: null });

  // Contadores globales (independientes de la vista actual)
  const [activosCount, setActivosCount] = useState(0);
  const [inactivosCount, setInactivosCount] = useState(0);

  /* ===== toasts ===== */
  useEffect(() => { if (!ok) return; const t = setTimeout(() => setOk(""), 3000); return () => clearTimeout(t); }, [ok]);
  useEffect(() => { if (!err) return; const t = setTimeout(() => setErr(""), 3000); return () => clearTimeout(t); }, [err]);

  /* ===== carga inicial ===== */
  async function refreshCatalogo() {
    const gs = await listarGrados().catch(() => []);
    setGrados(Array.isArray(gs) ? gs : []);
  }

  // Trae conteos para los botones Activos/Inactivos
  async function refreshCounts() {
    try {
      const [as, inas] = await Promise.all([
        listarMaestros(true).catch(() => []),
        listarMaestros(false).catch(() => []),
      ]);
      setActivosCount(Array.isArray(as) ? as.length : 0);
      setInactivosCount(Array.isArray(inas) ? inas.length : 0);
    } catch {
      // silencioso
    }
  }

  // Carga datos según la vista (activos/inactivos)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const [gs, us, ms] = await Promise.all([
          listarGrados().catch(() => []),
          listarUsuarios().catch(() => []),
          listarMaestros(verActivos).catch(() => []), // <<<<<<<<<< clave
        ]);
        if (!mounted) return;
        setGrados(Array.isArray(gs) ? gs : []);
        setUsuarios(Array.isArray(us) ? us : []);
        setMaestros(Array.isArray(ms) ? ms : []);
        refreshCounts(); // mantiene los badges Activos/Inactivos actualizados
      } catch (e) {
        if (mounted) setErr(String(e?.message || "No se pudo cargar"));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [verActivos]);

  /* ===== mapas auxiliares ===== */
  const usuariosById = useMemo(() => {
    const m = new Map();
    (usuarios || []).forEach((u) => m.set(sid(u), u));
    return m;
  }, [usuarios]);

  const gradosByIdName = useMemo(() => {
    const m = new Map();
    (grados || []).forEach((g) => m.set(sid(g), g?.nombre || ""));
    return m;
  }, [grados]);

  // materiasPorGrado: gradoId -> [{id, nombre}]
  const materiasPorGrado = useMemo(() => {
    const map = new Map();
    (grados || []).forEach((g) => {
      const gid = sid(g);
      const list = (g?.id_materias || []).map((mm) => {
        if (typeof mm === "string" || typeof mm === "number") {
          return { id: String(mm), nombre: "" }; // sin populate
        }
        return { id: sid(mm), nombre: mm?.nombre || "" };
      });
      map.set(gid, list.filter(x => x.id));
    });
    return map;
  }, [grados]);

  /* ===== helpers render ===== */
  const getUsuarioIdFromMaestro = (m) => {
    const objId = sid(m?.id_usuario);
    if (objId) return objId;
    return sid(m?.usuario);
  };

  const getUsuarioFromMaestro = (m) => {
    if (m?.usuario && typeof m.usuario === "object") return m.usuario;
    if (m?.id_usuario && typeof m.id_usuario === "object") return m.id_usuario;
    return usuariosById.get(getUsuarioIdFromMaestro(m));
  };

  const getCorreoFromMaestro = (m) => {
    const u = getUsuarioFromMaestro(m);
    return u?.correo || u?.email || m?.correo || "—";
  };

  const getActivoFromMaestro = (m) => {
    const u = getUsuarioFromMaestro(m);
    const inf = inferUserActive(u);
    if (inf !== null) return inf;
    return !!(
      m?.activo ?? m?.is_active ??
      (m?.estado && String(m.estado).toLowerCase() === "activo") ??
      (m?.status && String(m.status).toLowerCase() === "active")
    );
  };

  function gradoNameFromMaestro(m) {
    const fuente = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
    for (const row of fuente) {
      const rid = sid(row?.id_grado);
      const rname = row?.id_grado?.nombre || "";
      if (rid) return gradosByIdName.get(rid) || rname || "—";
      if (rname) return rname;
    }
    return "—";
  }

  //Soporta: ids sin populate + grado_completo:true
  function getMateriasDeMaestroEnGrado(maestro, gradoId) {
    const gId = sid(gradoId);
    if (!gId) return [];

    const filas = Array.isArray(maestro?.grado_materias) ? maestro.grado_materias : [];
    const fila = filas.find((r) => sid(r?.id_grado) === gId);
    if (!fila) return [];

    const catalogo = materiasPorGrado.get(String(gId)) || []; // [{id, nombre}]
    const nombrePorId = new Map(catalogo.map(m => [String(m.id), m.nombre || ""]));

    const raw = Array.isArray(fila?.id_materia) ? fila.id_materia : [];
    const ids = raw.map(sid).filter(Boolean);

    // Si es grado completo y no hay materias listadas -> todas del catálogo
    if (fila?.grado_completo === true && ids.length === 0 && catalogo.length > 0) {
      return catalogo.map(m => m.nombre).filter(Boolean);
    }

    // Mapear a nombres
    const nombres = raw.map((o) => {
      if (o && typeof o === "object" && o.nombre) return String(o.nombre);
      const id = sid(o);
      return nombrePorId.get(String(id)) || "";
    }).filter(Boolean);

    return nombres;
  }

  /* ===== filtros/orden ===== */
  // Dado que ya traemos activos o inactivos del backend, acá solo aplicamos búsqueda y filtro por grado
  const maestrosFiltradosPorGrado = useMemo(() => {
    if (!selectedGradoId) return maestros || [];
    const gid = sid(selectedGradoId);
    return (maestros || []).filter((m) => {
      const arr = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
      return arr.some((r) => sid(r?.id_grado) === gid);
    });
  }, [maestros, selectedGradoId]);

  const maestrosFiltrados = useMemo(() => {
    const q = norm(search);
    if (!q) return maestrosFiltradosPorGrado;
    return (maestrosFiltradosPorGrado || []).filter((m) => {
      const nombre = norm(m?.nombre);
      const apellido = norm(m?.apellido);
      const correo = norm(getCorreoFromMaestro(m));
      const grado = norm(gradoNameFromMaestro(m));
      return nombre.includes(q) || apellido.includes(q) || correo.includes(q) || grado.includes(q);
    });
  }, [maestrosFiltradosPorGrado, search]);

  const maestrosOrdenadosFiltrados = useMemo(() => {
    const arr = [...(maestrosFiltrados || [])];
    arr.sort((a, b) => {
      const aApe = norm(a?.apellido); const bApe = norm(b?.apellido);
      if (aApe !== bApe) return aApe.localeCompare(bApe, "es");
      const aNom = norm(a?.nombre); const bNom = norm(b?.nombre);
      if (aNom !== bNom) return aNom.localeCompare(bNom, "es");
      const aCor = norm(getCorreoFromMaestro(a)); const bCor = norm(getCorreoFromMaestro(b));
      return aCor.localeCompare(bCor, "es");
    });
    return arr;
  }, [maestrosFiltrados]);

  // Conteo por grado dentro de la lista actual (activos o inactivos según vista)
  const gradeCounts = useMemo(() => {
    const map = new Map();
    const list = maestros || [];
    (grados || []).forEach((g) => {
      const gid = sid(g);
      const c = list.filter((m) => {
        const arr = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
        return arr.some((r) => sid(r?.id_grado) === gid);
      }).length;
      map.set(gid, c);
    });
    return map;
  }, [maestros, grados]);

  /* ===== abrir modal ===== */
  function openEdit(m, focusGradeId = "") {
    setOk(""); setErr("");

    const uid = getUsuarioIdFromMaestro(m);
    let activo = inferUserActive(m?.usuario) ?? inferUserActive(m?.id_usuario);
    if (activo === null && uid) {
      getUsuarioById(uid).then((u) => {
        const inf = inferUserActive(u);
        setEdit((s) => ({ ...s, activo: inf === null ? s.activo : !!inf }));
      }).catch(() => {});
    }

    // Snapshot base (todas las asignaciones originales)
    const fuente = Array.isArray(m?.grado_materias) ? m.grado_materias : [];
    const baseGM = fuente.map((row) => ({
      id_grado: sid(row?.id_grado),
      grado_completo: !!row?.grado_completo,
      id_materia: (Array.isArray(row?.id_materia) ? row.id_materia : []).map(sid).filter(Boolean),
    })).filter((r) => r.id_grado);
    setEditBaseGM(baseGM);

    // Construir UI desde las filas originales
    let ui = fuente.map((row) => {
      const idGrado = sid(row?.id_grado);
      if (!idGrado) return null;

      const disp = materiasPorGrado.get(idGrado) || [];
      const dispIds = new Set(disp.map((x) => x.id));

      const actualesObjs = Array.isArray(row?.id_materia) ? row.id_materia : [];
      let materiasIds = actualesObjs
        .map((o) => sid(o))
        .filter((id) => id && (dispIds.size === 0 || dispIds.has(id)));

      if (row?.grado_completo === true && materiasIds.length === 0 && disp.length > 0) {
        materiasIds = disp.map((x) => x.id);
      }

      return { id_grado: idGrado, materias: materiasIds };
    }).filter(Boolean);

    // Si se abrió desde un grado específico, UI solo de ese grado (pero conservamos editBaseGM completo)
    const focus = sid(focusGradeId);
    if (focus) {
      const exists = ui.find(g => sid(g.id_grado) === focus);
      if (!exists) ui = [...ui, { id_grado: focus, materias: [] }];
      ui = ui.filter(g => sid(g.id_grado) === focus);
    }

    setAsignacionesUI(ui);
    setModalGradoId(focus || ui[0]?.id_grado || getPrimerGradoId(m) || "");

    setEdit({
      _id: sid(m),
      id_usuario: uid || "",
      nombre: m?.nombre || "",
      apellido: m?.apellido || "",
      correo: getCorreoFromMaestro(m) || "",
      activo: inferUserActive(m?.usuario) ?? inferUserActive(m?.id_usuario) ?? getActivoFromMaestro(m),
    });

    setEditOpen(true);
  }

  /* ===== acciones modal ===== */
  function addGradoToUI(gradoId) {
    const gId = sid(gradoId);
    if (!gId) return;
    setAsignacionesUI((prev) => {
      if (prev.some((x) => sid(x.id_grado) === gId)) return prev;
      return [...prev, { id_grado: gId, materias: [] }];
    });
    setModalGradoId(gId);
  }

  function removeGradoFromUI(gradoId) {
    const gId = sid(gradoId);
    setAsignacionesUI((prev) => prev.filter((x) => sid(x.id_grado) !== gId));
    setModalGradoId((curr) => (sid(curr) === gId ? "" : curr));
  }

  function addMateria(gradoId, materiaId) {
    const gId = sid(gradoId);
    const mId = sid(materiaId);
    if (!gId || !mId) return;
    const disp = materiasPorGrado.get(String(gId)) || [];
    const valido = disp.length === 0 ? true : disp.some((x) => x.id === mId);
    if (!valido) return;
    setAsignacionesUI((prev) =>
      prev.map((g) => {
        if (sid(g.id_grado) !== gId) return g;
        const next = Array.from(new Set([...(g.materias || []), mId]));
        return { ...g, materias: next };
      })
    );
  }

  function removeMateria(gradoId, materiaId) {
    const gId = sid(gradoId);
    const mId = sid(materiaId);
    setAsignacionesUI((prev) =>
      prev.map((g) => {
        if (sid(g.id_grado) !== gId) return g;
        const next = (g.materias || []).filter((id) => id !== mId);
        return { ...g, materias: next };
      })
    );
  }

  function materiasDisponibles(gradoId, actuales = []) {
    const disp = materiasPorGrado.get(String(gradoId)) || [];
    const taken = new Set((actuales || []).map(sid));
    return disp.filter((m) => !taken.has(m.id));
  }

  function gradosNoAsignados(ui) {
    const taken = new Set((ui || []).map((x) => sid(x.id_grado)));
    return (grados || []).filter((g) => !taken.has(sid(g)));
  }

  /* ===== guardar ===== */
  async function onSave(e) {
    e?.preventDefault?.();
    try {
      setOk(""); setErr("");
      if (!edit._id) throw new Error("ID de maestro inválido");
      if (!edit.id_usuario) throw new Error("ID de usuario no encontrado");

      // Filas "nuevas" desde la UI (validando contra catálogo)
      const uiRows = asignacionesUI.map((g) => {
        const disp = materiasPorGrado.get(String(g.id_grado)) || [];
        const dispIds = new Set(disp.map((x) => x.id));
        const selec = (g.materias || []).filter((id) => dispIds.size === 0 || dispIds.has(String(id)));
        const todas = disp.length > 0 && selec.length === disp.length;
        return {
          id_grado: g.id_grado,
          grado_completo: !!todas,
          id_materia: selec,
        };
      }).filter((row) => row.id_grado);

      // ¿Editando todo o solo un grado?
      const editingAll = !Boolean(selectedGradoId);

      let finalGM = [];
      if (editingAll) {
        // Reemplazo total (permite eliminar grados desde la UI)
        finalGM = uiRows;
      } else {
        // Fusión: conservar lo que ya tenía y sobreescribir SOLO los grados editados
        const baseMap = new Map((editBaseGM || []).map((r) => [String(r.id_grado), { ...r }]));
        for (const r of uiRows) {
          baseMap.set(String(r.id_grado), { ...r });
        }
        finalGM = Array.from(baseMap.values());
      }

      // 🔧 FIX: incluir nombre y apellido también
      await actualizarMaestro(edit._id, {
        nombre: (edit.nombre || "").trim(),
        apellido: (edit.apellido || "").trim(),
        grado_materias: finalGM,
      });

      // Usuario: activar/inactivar
      let currentUserObj = null;
      try { currentUserObj = await getUsuarioById(edit.id_usuario); } catch {}
      const patch = buildActivePatch(currentUserObj || {}, !!edit.activo);
      await actualizarUsuario(edit.id_usuario, patch);

      // Refrescar listas y conteos
      try {
        const [us, ms] = await Promise.all([listarUsuarios(), listarMaestros(verActivos)]);
        setUsuarios(Array.isArray(us) ? us : []);
        setMaestros(Array.isArray(ms) ? ms : []);
        refreshCounts();
      } catch {
        // Fallback optimista
        setMaestros((prev) =>
          prev.map((x) => {
            if (sid(x) !== sid(edit._id)) return x;
            return {
              ...x,
              nombre: (edit.nombre || "").trim(),
              apellido: (edit.apellido || "").trim(),
              grado_materias: finalGM,
              usuario: { ...(x.usuario || x.id_usuario || {}), ...patch },
              id_usuario: { ...(x.id_usuario || x.usuario || {}), ...patch },
              estado: patch.estado ?? (edit.activo ? "activo" : "inactivo"),
              status: patch.status ?? (edit.activo ? "active" : "inactive"),
              activo: !!edit.activo,
              is_active: !!edit.activo,
              enabled: !!edit.activo,
              habilitado: !!edit.activo,
            };
          })
        );
        refreshCounts();
      }

      setOk("Maestro actualizado correctamente.");
      setEditOpen(false);
    } catch (e2) {
      setErr(String(e2?.message || "No se pudo actualizar"));
    }
  }

  /* ===== acciones fila: eliminar / activar ===== */
  function askConfirm(text, onAccept) {
    setConfirm({ open: true, text, onAccept });
  }
  function closeConfirm() {
    setConfirm({ open: false, text: "", onAccept: null });
  }

  async function onRemove(maestro) {
    const id = sid(maestro);
    if (!id) return;
    askConfirm(
      "¿Seguro que deseas continuar? Si el maestro esta relacionado con otro registro se inactivará; si no, se eliminará permanentemente.",
      async () => {
        try {
          const resp = await eliminarMaestro(id); // { message: ... }
          const msg = resp?.message || "Operación realizada.";
          if (/permanente/i.test(msg)) {
            // Eliminado definitivo: saca de la lista
            setMaestros((prev) => prev.filter((m) => sid(m) !== id));
          } else {
            // Inactivado: reflejar estado en memoria
            setMaestros((prev) =>
              prev.map((m) => {
                if (sid(m) !== id) return m;
                const u = m.id_usuario || m.usuario || {};
                return {
                  ...m,
                  id_usuario: { ...u, activo: false },
                  usuario: { ...u, activo: false },
                  activo: false,
                  estado: "inactivo",
                  status: "inactive",
                  is_active: false,
                  enabled: false,
                  habilitado: false,
                };
              })
            );
          }
          setOk(msg);
          // Refrescar lista actual
          const ms = await listarMaestros(verActivos).catch(() => []);
          setMaestros(Array.isArray(ms) ? ms : []);
          refreshCounts();
        } catch (e) {
          setErr(String(e?.message || "No se pudo eliminar"));
        } finally {
          closeConfirm();
        }
      }
    );
  }

  async function onActivate(maestro) {
    const id = sid(maestro);
    if (!id) return;
    try {
      const resp = await activarMaestro(id); // { message: ... }
      const msg = resp?.message || "Operación realizada.";
      setOk(msg);

      // Volver a consultar la lista ACTUAL (activos o inactivos)
      const ms = await listarMaestros(verActivos).catch(() => []);
      setMaestros(Array.isArray(ms) ? ms : []);
      refreshCounts();
    } catch (e) {
      setErr(String(e?.message || "No se pudo activar"));
    }
  }

  return {
    // estado base
    loading, ok, err, setOk, setErr,

    // datos tabla
    maestros, setMaestros,
    maestrosOrdenadosFiltrados,

    // filtros
    activosCount, inactivosCount, verActivos, setVerActivos,
    search, setSearch,
    grados, selectedGradoId, setSelectedGradoId, gradeCounts,

    // helpers UI
    gradoNameFromMaestro, getMateriasDeMaestroEnGrado,
    getCorreoFromMaestro, getActivoFromMaestro,

    // edición
    editOpen, setEditOpen, edit, setEdit, openEdit, onSave,

    // modal materias/grados
    asignacionesUI,
    modalGradoId, setModalGradoId,
    materiaSearch, setMateriaSearch,
    materiasPorGrado, gradosByIdName,
    addGradoToUI, removeGradoFromUI,
    addMateria, removeMateria,
    materiasDisponibles, gradosNoAsignados,

    // catálogo (por si lo necesitas)
    refreshCatalogo,

    // acciones fila
    onRemove, onActivate,

    // confirm dialog
    confirm, closeConfirm, askConfirm,
  };
}

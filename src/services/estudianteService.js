// src/services/estudianteService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const ESTUDIANTES_URL = `${API_ROOT}/estudiantes`;

/* ===========================
   Mapper de mensajes (frontend)
   =========================== */
function mapBackendMessage(msg = "") {
  const t = String(msg || "").toLowerCase();

  // eliminaciones / inactivaciones
  if (t.includes("eliminación lógica exitosa")) return "Alumno inactivado correctamente.";
  if (t.includes("el usuario ya está inactivo")) return "El alumno ya estaba inactivo.";
  if (t.includes("eliminación permanente exitosa")) return "Alumno eliminado permanentemente.";

  // activación
  if (t.includes("activación exitosa")) return "Alumno reactivado correctamente.";

  // genéricos
  if (t.includes("operación realizada")) return "Operación realizada correctamente.";
  if (t.includes("ok")) return "Operación exitosa.";

  // por defecto, deja el original o un genérico amable
  return msg || "Operación completada.";
}

/** Normaliza mensaje de error desde JSON o texto */
async function parseErrorMessage(res, fallback) {
  let body = "";
  try {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const j = await res.json().catch(() => ({}));
      let msg = j?.message ?? j?.error ?? j?.msg ?? "";
      if (Array.isArray(msg)) msg = msg.join(", ");
      body = String(msg || "");
    } else {
      body = await res.text().catch(() => "");
    }
  } catch {}
  if (!body) body = res.statusText || "";

  // Si usabas DUP_PAT en tu proyecto, mantenlo protegido
  if (typeof DUP_PAT !== "undefined" && (res.status === 409 || DUP_PAT.test(body))) {
    return "El estudiante ya existe";
  }

  return body?.trim() ? body : fallback;
}

/* ===========================
   Servicios (con ?activo=)
   =========================== */

/** Lista estudiantes. Si pasas `activo` (true/false) agrega ?activo= */
export async function listarEstudiantes(activo /* boolean opcional */) {
  const url =
    typeof activo === "boolean"
      ? `${ESTUDIANTES_URL}?activo=${activo ? "true" : "false"}`
      : ESTUDIANTES_URL;

  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los estudiantes"));
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : data?.data || [];
}

/** Obtiene un estudiante por id. Soporta ?activo= opcional */
export async function getEstudianteById(id, activo /* boolean opcional */) {
  if (!id) throw new Error("id no definido");
  const url =
    typeof activo === "boolean"
      ? `${ESTUDIANTES_URL}/${id}?activo=${activo ? "true" : "false"}`
      : `${ESTUDIANTES_URL}/${id}`;

  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Estudiante no encontrado"));
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text);
}

/** Obtiene un estudiante por id_usuario. Soporta ?activo= opcional */
export async function getEstudianteByUsuarioId(idUsuario, activo /* boolean opcional */) {
  if (!idUsuario) throw new Error("idUsuario no definido");
  const url =
    typeof activo === "boolean"
      ? `${ESTUDIANTES_URL}/usuario/${idUsuario}?activo=${activo ? "true" : "false"}`
      : `${ESTUDIANTES_URL}/usuario/${idUsuario}`;

  const res = await fetch(url, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Estudiante no encontrado"));
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text);
}

/** Crear estudiante con usuario */
export async function crearEstudiante(payload) {
  const res = await fetch(`${API_ROOT}/estudiantes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const msg = await parseErrorMessage(res, "No se pudo crear el estudiante");
    console.error("POST /estudiantes FAILED:", msg);
    throw new Error(msg);
  }

  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Actualiza parcial (por ejemplo { nombre, id_grado }) */
export async function actualizarEstudiante(id, parcial) {
  const res = await fetch(`${ESTUDIANTES_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(parcial),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo actualizar el estudiante"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Elimina (o inactiva) un estudiante — devuelve message ya mapeado */
export async function eliminarEstudiante(id) {
  const res = await fetch(`${ESTUDIANTES_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  let data = null;
  try { data = await res.json(); } catch {}

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "No se pudo eliminar el estudiante"));
  }

  // Normaliza mensaje para la UI
  const message = mapBackendMessage(data?.message);
  return { ...data, message };
}

/** Activar/Reactivar estudiante — PATCH /estudiantes/:id/activar (message mapeado) */
export async function activarEstudiante(id) {
  const res = await fetch(`${ESTUDIANTES_URL}/${id}/activar`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  let data = null;
  try { data = await res.json(); } catch {}

  if (!res.ok) {
    // Intenta mapear el texto del backend si vino como error
    const msg = mapBackendMessage(data?.message || "No se pudo activar el estudiante");
    throw new Error(msg);
  }

  const message = mapBackendMessage(data?.message || "Activación exitosa.");
  return { ...data, message };
}

/**Dashboard */
/** Obtiene todos los quizzes pendientes de un estudiante */
export async function getQuizzesPendientes(idEstudiante) {
  if (!idEstudiante) throw new Error("idEstudiante no definido");

  const res = await fetch(`${ESTUDIANTES_URL}/${idEstudiante}/quizzes-pendientes`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json();
}

/** Obtiene todos los quizzes pendientes de una materia específica para un estudiante */
export async function getQuizzesPendientesMateria(idEstudiante, idMateria) {
  if (!idEstudiante || !idMateria) throw new Error("Parámetros insuficientes: idEstudiante o idMateria no definidos");

  const res = await fetch(`${ESTUDIANTES_URL}/${idEstudiante}/quizzes-pendientes/${idMateria}`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json();
}



/** Obtiene el detalle del estudiante con su grado, usando id_usuario */
export async function getUserDetalle(idUsuario) {
  if (!idUsuario) throw new Error("idUsuario no definido");

  const res = await fetch(`${ESTUDIANTES_URL}/userdetalle/${idUsuario}`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el detalle del estudiante"));

  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}



/** Actualiza los colores del estudiante */
export async function actualizarColores(idEstudiante, colores) {
  if (!idEstudiante) throw new Error("idEstudiante no definido");
  if (!colores || typeof colores !== "object")
    throw new Error("Debe enviar un objeto con colorPrimario y colorSecundario");

  const res = await fetch(`${ESTUDIANTES_URL}/${idEstudiante}/colores`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(colores),
  });

  if (!res.ok) {
    const msg = await parseErrorMessage(res, "No se pudieron actualizar los colores del estudiante");
    throw new Error(msg);
  }

  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}




// src/services/maestroService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const MAESTROS_URL = `${API_ROOT}/maestros`;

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
  if (res.status === 409 || DUP_PAT.test(body)) return "El maestro ya existe";
  return body?.trim() ? body : fallback;
}

/** Lista maestros; si pasas true/false en `activo`, lo manda como query (?activo=true|false) */
export async function listarMaestros(activo) {
  const query = typeof activo === "boolean" ? `?activo=${activo}` : "";
  const res = await fetch(`${MAESTROS_URL}${query}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los maestros"));
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : data?.data || [];
}

/** Obtiene un maestro por id */
export async function getMaestroById(id) {
  const res = await fetch(`${MAESTROS_URL}/${id}?activo=true`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el maestro"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, nombre, apellido, correo, grados: [{ nombre_grado, grado_completo, materias }] }
}

/** Crear maestro con usuario */
export async function crearMaestro(payload) {
  const res = await fetch(MAESTROS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || "No se pudo crear el maestro";
    console.error("POST /maestros FAILED:", msg);
    throw new Error(msg);
  }

  return data?.data || data;
}

/** Actualiza maestro (PATCH) */
export async function actualizarMaestro(id, partialPayload) {
  const res = await fetch(`${MAESTROS_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(partialPayload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "No se pudo actualizar el maestro");
  return data?.data || data;
}

/** Activar (reactivar) maestro — PATCH /maestros/:id/activar */
export async function activarMaestro(id) {
  const res = await fetch(`${MAESTROS_URL}/${id}/activar`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok) {
    throw new Error(data?.message || "No se pudo activar el maestro");
  }
  return data || { message: "Activación exitosa." };
}

/** Eliminar maestro */
export async function eliminarMaestro(id) {
  const res = await fetch(`${MAESTROS_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  let data = null;
  try {
    data = await res.json();
  } catch (err) {
    console.warn("No se pudo parsear JSON al eliminar maestro", err);
  }

  if (!res.ok) throw new Error(data?.message || "No se pudo eliminar el maestro");
  return data || { success: true };
}

/** Obtener las materias de un grado específico para un maestro */
export async function getMateriasDeGrado(maestroId, gradoId) {
  const res = await fetch(`${MAESTROS_URL}/${maestroId}/grado/${gradoId}/materias`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron obtener las materias"));
  const data = await res.json().catch(() => []);
  return data;
}

/** Obtener un maestro por id_usuario */
export async function getMaestroByUsuarioId(idUsuario) {
  const res = await fetch(`${MAESTROS_URL}/usuario/${idUsuario}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el maestro"));
  const data = await res.json().catch(() => ({}));
  return data;
}

// src/services/maestroService.js (agrega esto)
export async function getAsignacionesMaestro() {
  const res = await fetch(`${API_ROOT}/maestros/asignaciones`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron obtener las asignaciones"));
  const data = await res.json().catch(() => ({}));
  return data; // Array de {grado, materias, grado_completo}
}

/** Obtener quizzes por estado, grado y materia */
export async function getQuizzesPorEstado(estado, id_grado, id_materia) {
  if (!estado || !id_grado || !id_materia) {
    throw new Error("Faltan parámetros: estado, id_grado o id_materia");
  }

  const url = `${API_ROOT}/quizzes/${estado}/${id_grado}/${id_materia}`;
  const res = await fetch(url, { headers: getAuthHeaders() });

  if (!res.ok) {
    throw new Error(`Error al obtener quizzes: ${res.status} ${res.statusText}`);
  }

  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}
// src/services/progresoService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const PROGRESOS_URL = `${API_ROOT}/progresos`;

/** Normaliza mensaje de error desde JSON o texto */
async function parseErrorMessage(res, fallback) {
  let body = "";
  try {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const j = await res.json();
      let msg = j?.message ?? j?.error ?? j?.msg ?? "";
      if (Array.isArray(msg)) msg = msg.join(", ");
      body = String(msg || "");
    } else {
      body = await res.text();
    }
  } catch {}

  if (res.status === 409 || DUP_PAT.test(body)) return "El progreso ya existe";
  return body?.trim() ? body : fallback;
}

/** Lista todos los progresos */
export async function listarProgresos() {
  const res = await fetch(PROGRESOS_URL, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los progresos"));
  const data = await res.json().catch(() => ({}));
  return Array.isArray(data) ? data : data?.data || [];
}

/** Obtiene un progreso por ID */
export async function getProgresoById(id) {
  const res = await fetch(`${PROGRESOS_URL}/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el progreso"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, id_estudiante, id_grado, id_materia, nivel, puntos }
}

/** Crea un nuevo progreso */
export async function crearProgreso({ id_estudiante, id_grado, id_materia, nivel, puntos }) {
  const res = await fetch(PROGRESOS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ id_estudiante, id_grado, id_materia, nivel, puntos }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo crear el progreso"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Actualiza un progreso (parcial) */
export async function actualizarProgreso(id, parcial) {
  const res = await fetch(`${PROGRESOS_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(parcial),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo actualizar el progreso"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Elimina un progreso */
export async function eliminarProgreso(id) {
  const res = await fetch(`${PROGRESOS_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo eliminar el progreso"));
  try { return await res.json(); } catch { return true; }
}

/** Obtiene el ranking de los progresos */
export async function obtenerRanking() {
  const res = await fetch(`${PROGRESOS_URL}/ranking`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el ranking"));
  const data = await res.json().catch(() => ({}));
  return data || [];
}

/** Obtiene el ranking de un progreso por grado, materia y quiz */
export async function obtenerRankingPorGradoMateriaQuiz(gradoId, materiaId, quizId) {
  const res = await fetch(`${PROGRESOS_URL}/ranking/${gradoId}/${materiaId}/${quizId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el ranking"));
  const data = await res.json().catch(() => ({}));
  return data || [];
}

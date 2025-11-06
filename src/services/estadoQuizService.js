// src/services/estadoQuizService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const ESTADO_QUIZZES_URL = `${API_ROOT}/estado-quizzes`;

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

  if (res.status === 409 || DUP_PAT.test(body)) return "El estado del quiz ya existe";
  return body?.trim() ? body : fallback;
}

/** Lista todos los estados de los quizzes */
export async function listarEstadoQuizzes() {
  const res = await fetch(ESTADO_QUIZZES_URL, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los estados de los quizzes"));
  const data = await res.json().catch(() => ({}));
  return Array.isArray(data) ? data : data?.data || [];
}

/** Obtiene el estado de un quiz por ID */
export async function getEstadoQuizById(id) {
  const res = await fetch(`${ESTADO_QUIZZES_URL}/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el estado del quiz"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, id_quiz, ids_estudiantes, estado }
}

/** Crea un nuevo estado de quiz */
export async function crearEstadoQuiz({ id_quiz, ids_estudiantes, estado }) {
  const res = await fetch(ESTADO_QUIZZES_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ id_quiz, ids_estudiantes, estado }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo crear el estado del quiz"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Actualiza el estado de un quiz (parcial) */
export async function actualizarEstadoQuiz(id, parcial) {
  const res = await fetch(`${ESTADO_QUIZZES_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(parcial),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo actualizar el estado del quiz"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Elimina un estado de quiz */
export async function eliminarEstadoQuiz(id) {
  const res = await fetch(`${ESTADO_QUIZZES_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo eliminar el estado del quiz"));
  try { return await res.json(); } catch { return true; }
}

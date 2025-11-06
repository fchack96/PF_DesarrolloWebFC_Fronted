import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const MAESTROS_URL = `${API_ROOT}/maestros`;
const QUIZZES_URL = `${API_ROOT}/quizzes`;
const GRADOS_URL = `${API_ROOT}/grados`;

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
  const res = await fetch(`${MAESTROS_URL}/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el maestro"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, nombre, apellido, correo, grados: [{ nombre_grado, grado_completo, materias }] }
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


/** Obtiene un grado por id */
export async function getGradoById(id) {
  const res = await fetch(`${GRADOS_URL}/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el grado"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, nombre, id_materias: string[] }
}

/** api para ver los maestros por grado y sus materias*/
export async function getGradoYMateriasPorUsuarioId(idUsuario) {
  try {
    const res = await fetch(`${MAESTROS_URL}/usuario/${idUsuario}/grado-y-materias`, {
      headers: getAuthHeaders(),
    });
    
    if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron obtener el grado y las materias"));

    const data = await res.json().catch(() => ({}));
    return data; // { grado, materias }
  } catch (error) {
    console.error("Error al obtener grado y materias:", error);
    throw new Error("No se pudo obtener el grado y las materias");
  }
}
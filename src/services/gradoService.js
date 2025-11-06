// src/services/gradoService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const GRADOS_URL = `${API_ROOT}/grados`;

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
  if (res.status === 409 || DUP_PAT.test(body)) return "El grado ya existe";
  return body?.trim() ? body : fallback;
}

/** Lista todos los grados */
export async function listarGrados() {
  const res = await fetch(GRADOS_URL, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los grados"));
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : data?.data || [];
}

/** Obtiene un grado por id */
export async function getGradoById(id) {
  const res = await fetch(`${GRADOS_URL}/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo obtener el grado"));
  const data = await res.json().catch(() => ({}));
  return data; // { _id/id, nombre, id_materias: string[] }
}

/** Crear un grado: { nombre: string, id_materias?: string[] } */
export async function crearGrado({ nombre, id_materias = [] }) {
  const res = await fetch(GRADOS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ nombre, id_materias }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo crear el grado"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Actualiza parcial: { nombre? , id_materias? } */
export async function actualizarGrado(id, parcial) {
  const res = await fetch(`${GRADOS_URL}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(parcial),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo actualizar el grado"));
  const data = await res.json().catch(() => ({}));
  return data?.data || data;
}

/** Elimina un grado */
export async function eliminarGrado(id) {
  const res = await fetch(`${GRADOS_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo eliminar el grado"));
  try { return await res.json(); } catch { return true; }
}

/* ================= Helpers convenientes ================= */

/** Añade una materia al grado (evita duplicados) */
export async function agregarMateriaAGrado(idGrado, idMateria) {
  const g = await getGradoById(idGrado);
  const arr = Array.isArray(g?.id_materias) ? g.id_materias.slice() : [];
  if (!idMateria || arr.includes(idMateria)) return g;
  arr.push(idMateria);
  return actualizarGrado(idGrado, { id_materias: arr });
}

/** Quita una materia del grado */
export async function quitarMateriaDeGrado(idGrado, idMateria) {
  const g = await getGradoById(idGrado);
  const arr = (Array.isArray(g?.id_materias) ? g.id_materias : []).filter(x => x !== idMateria);
  return actualizarGrado(idGrado, { id_materias: arr });
}

/** Reemplaza el arreglo completo de materias del grado */
export async function setMateriasDeGrado(idGrado, idsMaterias) {
  return actualizarGrado(idGrado, {
    id_materias: Array.isArray(idsMaterias) ? idsMaterias : [],
  });
}

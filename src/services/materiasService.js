// src/services/materiasService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";

/**
 * Obtiene el detalle del estudiante (usando el nuevo endpoint userdetalle)
 */
export async function getEstudianteDetalle(idUsuario) {
  if (!idUsuario) throw new Error("idUsuario no definido");

  const url = `${API_ROOT}/estudiantes/userdetalle/${idUsuario}`;
  const res = await fetch(url, { headers: getAuthHeaders() });

  if (!res.ok) throw new Error("No se pudo obtener el detalle del estudiante");

  return res.json();
}

/**
 * Obtiene un grado por su id
 */
export async function getGradoById(idGrado) {
  if (!idGrado) throw new Error("idGrado no definido");

  const url = `${API_ROOT}/grados/${idGrado}`;
  const res = await fetch(url, { headers: getAuthHeaders() });

  if (!res.ok) throw new Error("No se pudo obtener el grado");

  return res.json();
}

/**
 * Obtiene las materias del estudiante a partir de su id_usuario
 * Retorna un array de materias con { _id, nombre }
 */
export async function getMateriasByUsuarioId(idUsuario) {
  const estudiante = await getEstudianteDetalle(idUsuario);

  if (!estudiante?.id_grado?._id) {
    console.warn("El estudiante no tiene un grado asignado");
    return [];
  }

  const grado = await getGradoById(estudiante.id_grado._id);

  return Array.isArray(grado?.id_materias)
    ? grado.id_materias.map((m) => ({
        _id: m._id,
        nombre: m.nombre,
      }))
    : [];
}

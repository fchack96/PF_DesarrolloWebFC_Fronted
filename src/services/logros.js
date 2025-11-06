import { getAuthHeaders } from "./authService";
import axios from "axios";

const API_ROOT = "http://localhost:3001/api";

/** Obtener id del estudiante por id_usuario */
export async function getEstudianteByUsuario(idUsuario) {
  const res = await fetch(`${API_ROOT}/estudiantes/usuario/${idUsuario}`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "No se pudo obtener el estudiante");
  return data; // { _id, nombre, apellido }
}


/** Obtener progreso/logros por id_estudiante */
export async function getProgresoByEstudiante(idEstudiante) {
  const res = await fetch(`${API_ROOT}/progresos/por-estudiante/${idEstudiante}`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => []);
  if (!res.ok) throw new Error(data?.message || "No se pudo obtener el progreso");
  return Array.isArray(data) ? data : [];
}

export const getEstudianteDetalle = async (userId, token) => {
  const res = await axios.get(`http://localhost:3001/api/estudiantes/userdetalle/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data;
};


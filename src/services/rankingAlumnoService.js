import axios from "axios";

const API_BASE = "http://localhost:3001/api";

// Obtener todos los grados
export const obtenerGrados = async () => {
  try {
    const response = await axios.get(`${API_BASE}/grados`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener grados:", error);
    return [];
  }
};

// Ranking general
export const obtenerRankingGeneral = async () => {
  try {
    const response = await axios.get(`${API_BASE}/progresos/ranking`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener ranking general:", error);
    return [];
  }
};

// Ranking por grado (opcionalmente por materia)
export const obtenerRankingPorGrado = async (idGrado, idMateria) => {
  try {
    const url = idMateria
      ? `${API_BASE}/progresos/ranking/${idGrado}/${idMateria}`
      : `${API_BASE}/progresos/ranking/${idGrado}`;

    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error("Error al obtener ranking por grado:", error);
    return [];
  }
};

// ✅ Obtener grado del usuario actual
export const obtenerGradoDelUsuario = async (idUsuario) => {
  if (!idUsuario) return null;
  try {
    const response = await axios.get(`${API_BASE}/estudiantes/userdetalle/${idUsuario}`);
    return response.data?.id_grado || null;
  } catch (error) {
    console.error("Error al obtener grado del usuario:", error);
    return null;
  }
};

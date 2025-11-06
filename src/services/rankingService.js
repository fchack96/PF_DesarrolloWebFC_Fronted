// src/services/rankingService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
// TODO: Cuando te den el endpoint, reemplaza esta URL
const RANKING_URL = `${API_ROOT}/ranking`; // ⚠️ AJUSTAR CUANDO TENGAS EL ENDPOINT

/** Helper para parsear errores */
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
  return body?.trim() ? body : fallback;
}

/**
 * Obtiene el ranking de un quiz específico
 * @param {string} idQuiz - ID del quiz
 * @returns {Promise<Array>} Lista de estudiantes con su desempeño
 * 
 * Estructura esperada de respuesta:
 * [
 *   {
 *     idEstudiante: "...",
 *     nombreEstudiante: "Juan Pérez",
 *     puntaje: 85,
 *     respuestasCorrectas: 17,
 *     respuestasIncorrectas: 3
 *   },
 *   ...
 * ]
 */
export async function obtenerRankingPorQuiz(idQuiz) {
  if (!idQuiz) throw new Error("ID de quiz no proporcionado");
  
  // TODO: Ajustar la URL según el endpoint real que te den
  const url = `${RANKING_URL}/quiz/${idQuiz}`;
  
  const res = await fetch(url, { headers: getAuthHeaders() });
  
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "No se pudo obtener el ranking"));
  }
  
  const data = await res.json().catch(() => ({}));
  const ranking = Array.isArray(data) ? data : data?.data || [];
  
  // Ordenar por puntaje descendente
  return ranking.sort((a, b) => (b.puntaje || 0) - (a.puntaje || 0));
}

/**
 * Obtiene los quizzes de una materia específica
 * @param {string} idMateria - ID de la materia
 * @returns {Promise<Array>} Lista de quizzes
 */
export async function obtenerQuizzesPorMateria(idMateria) {
  if (!idMateria) throw new Error("ID de materia no proporcionado");
  
  // TODO: Ajustar según el endpoint real
  const url = `${API_ROOT}/quizzes/materia/${idMateria}`;
  
  const res = await fetch(url, { headers: getAuthHeaders() });
  
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "No se pudieron obtener los quizzes"));
  }
  
  const data = await res.json().catch(() => ({}));
  return Array.isArray(data) ? data : data?.data || [];
}
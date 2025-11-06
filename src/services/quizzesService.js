// src/services/quizzesService.js
import { getAuthHeaders } from "./authService";

const API_ROOT = "http://localhost:3001/api";
const QUIZZES_URL = `${API_ROOT}/quizzes`;

// Helper para parsear errores de la API
const DUP_PAT = /(E11000|duplicate key|duplicad|ya existe|únic|unique)/i;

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
  if (res.status === 409 || DUP_PAT.test(body)) return "El quiz ya existe";
  return body?.trim() ? body : fallback;
}

// ----------- Servicios de API ---------------

// Lista todos los quizzes
export async function listarQuizzes() {
  try {
    const res = await fetch(QUIZZES_URL, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("No se pudieron cargar los quizzes");
    const data = await res.json();
    return Array.isArray(data) ? data : data?.data || [];
  } catch (error) {
    console.error("Error al listar quizzes:", error);
    throw error;
  }
}

// Obtiene un quiz por su ID
export async function getQuizzById(id) {
  try {
    if (!id) throw new Error("ID de quiz no proporcionado");
    const res = await fetch(`${QUIZZES_URL}/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error("Quiz no encontrado");
    return await res.json().catch(() => null);
  } catch (error) {
    console.error("Error al obtener el quiz:", error);
    throw error;
  }
}

// Obtiene quizzes por ID de materia
export async function getQuizzesByMateriaId(materiaId) {
  try {
    if (!materiaId) throw new Error("materiaId no proporcionado");

    const res = await fetch(`${QUIZZES_URL}?materiaId=${materiaId}`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudieron cargar los quizzes"));
    
    const data = await res.json().catch(() => []);
    return Array.isArray(data) ? data : data?.data || [];
  } catch (error) {
    console.error("Error al obtener quizzes por materia:", error);
    throw error;
  }
}

/** Calcular resultado del quiz */

// src/services/quizzesService.js
export async function calcularQuiz({ idEstudiante, idQuiz, respuestasEstudiante }) {
  try {
    // Validación básica antes del fetch
    if (!idEstudiante || !idQuiz || !Array.isArray(respuestasEstudiante)) {
      throw new Error("Faltan datos necesarios para calcular el quiz");
    }
    console.log("respuestas alumno",respuestasEstudiante);

    const res = await fetch(`${QUIZZES_URL}/calcular`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ idEstudiante, idQuiz, respuestasEstudiante }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      // El backend devuelve JSON con { statusCode, message }
      const msg = data?.message || "Error calculando quiz";
      throw new Error(msg);
    }

    return data;
  } catch (error) {
    console.error("Error calculando quiz:", error);
    throw error;
  }
}


// Crear un nuevo quiz
export async function crearQuiz(quizData) {
  try {
    const res = await fetch(QUIZZES_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(quizData),
    });

    if (!res.ok) {
      const msg = await parseErrorMessage(res, "No se pudo crear el quiz");
      console.error("POST /quizzes FAILED:", msg);
      throw new Error(msg);
    }

    const data = await res.json().catch(() => ({}));
    return data?.data || data;
  } catch (error) {
    console.error("Error al crear el quiz:", error);
    throw error;
  }
}

// Actualiza un quiz parcialmente
export async function actualizarQuiz(id, parcial) {
  try {
    const res = await fetch(`${QUIZZES_URL}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify(parcial),
    });
    
    if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo actualizar el quiz"));
    const data = await res.json().catch(() => ({}));
    return data?.data || data;
  } catch (error) {
    console.error("Error al actualizar el quiz:", error);
    throw error;
  }
}

// Eliminar un quiz por ID
export async function eliminarQuiz(id) {
  try {
    const res = await fetch(`${QUIZZES_URL}/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo eliminar el quiz"));
    
    try {
      return await res.json();
    } catch {
      return true;
    }
  } catch (error) {
    console.error("Error al eliminar el quiz:", error);
    throw error;
  }
}


// Publicar un quiz
export async function publicarQuiz(quizId) {
  try {
    if (!quizId) throw new Error("ID de quiz no proporcionado");

    const res = await fetch(`http://localhost:3001/api/maestros/publicar-quiz/${quizId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const msg = data?.message || "Error al publicar el quiz";
      throw new Error(msg);
    }

    return data; // { message: "Quiz publicado correctamente a los estudiantes." }
  } catch (error) {
    console.error("Error al publicar el quiz:", error);
    throw error;
  }
}

// src/maestro/AlumnosAsignados/Ranking/SeleccionarQuizEspecifico.jsx
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getAuthHeaders } from "../../../services/authService";

export default function SeleccionarQuizEspecifico() {
  const navigate = useNavigate();
  const location = useLocation();
  const { idGrado, materias = [] } = location.state || {};

  const [materiaSeleccionada, setMateriaSeleccionada] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!idGrado) {
      navigate("/maestro/alumnos/ranking");
      return;
    }
    cargarQuizzes();
  }, [idGrado]);

  async function cargarQuizzes() {
    try {
      setLoadingQuizzes(true);
      setError("");
      const res = await fetch("http://localhost:3001/api/quizzes", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Error al cargar los quizzes");
      const data = await res.json();
      const idsMaterias = materias.map(m => m._id);
      const filtrados = data.filter(q => idsMaterias.includes(q.id_materia?._id));
      setQuizzes(filtrados);
    } catch (err) {
      setError(err.message || "Error al cargar los quizzes");
      setQuizzes([]);
    } finally {
      setLoadingQuizzes(false);
    }
  }

  function seleccionarMateria(idMateria) {
    setMateriaSeleccionada(idMateria);
  }

  function verRankingMateria() {
    navigate("/maestro/alumnos/ranking/ver", {
      state: { idGrado, idMateria: materiaSeleccionada },
    });
  }

  function verRankingGrado() {
    navigate("/maestro/alumnos/ranking/grado", {
      state: { idGrado },
    });
  }

  function volver() {
    navigate("/maestro/alumnos/ranking");
  }

  const quizzesFiltrados = materiaSeleccionada
    ? quizzes.filter(quiz => quiz.id_materia?._id === materiaSeleccionada)
    : [];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={volver}
          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Volver a selección de grado
        </button>
        {idGrado && (
          <button
            onClick={verRankingGrado}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Ver ranking de este grado
          </button>
        )}
      </div>

      <h1 className="text-3xl font-bold text-slate-800 mb-6">
        Seleccionar Materia y Quiz
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel de Materias */}
        <div>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            1. Selecciona una Materia
          </h2>
          {materias.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
              No hay materias disponibles para este grado
            </div>
          ) : (
            <div className="space-y-2">
              {materias.map((materia) => (
                <button
                  key={materia._id}
                  onClick={() => seleccionarMateria(materia._id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                    materiaSeleccionada === materia._id
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 bg-white hover:border-indigo-300"
                  }`}
                >
                  <span className="font-medium text-slate-800">{materia.nombre}</span>
                </button>
              ))}

              {/* Botón para ir al ranking de la materia debajo de la lista */}
              {materiaSeleccionada && (
                <button
                  onClick={verRankingMateria}
                  className="mt-4 w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Ver ranking de esta materia
                </button>
              )}
            </div>
          )}
        </div>

        {/* Panel de Quizzes */}
        <div>
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            Quiz disponibles
          </h2>

          {!materiaSeleccionada ? (
            <div className="bg-slate-50 border border-slate-200 text-slate-600 px-4 py-3 rounded-lg">
              Primero selecciona una materia
            </div>
          ) : loadingQuizzes ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-slate-600 text-sm">Cargando quizzes...</p>
            </div>
          ) : quizzesFiltrados.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
              No hay quizzes disponibles para esta materia
            </div>
          ) : (
            <div className="space-y-2">
              {quizzesFiltrados.map((quiz) => (
                <button
                  key={quiz._id}
                  onClick={verRankingMateria}
                  className="w-full text-left px-4 py-3 rounded-lg border-2 border-slate-200 bg-white hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                >
                  <div className="font-medium text-slate-800">
                    {quiz.nombre || "Quiz sin título"}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// src/maestro/AlumnosAsignados/Ranking/Ranking.jsx
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Ranking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { idGrado, idMateria } = location.state || {};

  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!idGrado || !idMateria) {
      navigate("/maestro/alumnos/ranking");
      return;
    }
    cargarRanking();
  }, [idGrado, idMateria]);

  async function cargarRanking() {
    try {
      setLoading(true);
      setError("");
      const url = `http://localhost:3001/api/progresos/ranking/${idGrado}/${idMateria}`;
      const res = await fetch(url, { headers: { "Content-Type": "application/json" } });
      if (!res.ok) throw new Error("Error al cargar el ranking");
      const data = await res.json();
      setRanking(Array.isArray(data) ? data.sort((a, b) => (b.puntos || 0) - (a.puntos || 0)) : []);
    } catch (err) {
      setError(err.message || "Error al cargar el ranking");
    } finally {
      setLoading(false);
    }
  }

  function volver() {
    navigate("/maestro/alumnos/ranking/quiz", { state: { idGrado } });
  }

  function getMedalColor(posicion) {
    if (posicion === 1) return "text-yellow-500";
    if (posicion === 2) return "text-gray-400";
    if (posicion === 3) return "text-amber-600";
    return "text-slate-400";
  }

  function getMedalIcon(posicion) {
    if (posicion <= 3) return "🏆";
    return posicion;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <button
          onClick={volver}
          className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
        >
          ← Volver a selección de materia
        </button>
      </div>

      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Ranking de la materia</h1>
        <p className="text-indigo-100">Resultados ordenados por puntaje</p>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-slate-600">Cargando ranking...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!loading && !error && ranking.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-6 py-4 rounded-lg text-center">
          <p className="text-lg font-medium">No hay resultados disponibles</p>
          <p className="text-sm mt-1">Aún no hay estudiantes que hayan completado esta materia</p>
        </div>
      )}

      {!loading && !error && ranking.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
            <div className="grid grid-cols-12 gap-4 font-semibold text-slate-700 text-sm">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-3">Estudiante</div>
              <div className="col-span-2 text-center">Grado</div>
              <div className="col-span-3 text-center">Materia</div>
              <div className="col-span-2 text-center">Puntaje</div>
              <div className="col-span-1 text-center">Nivel</div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {ranking.map((estudiante, index) => {
              const posicion = index + 1;
              return (
                <div
                  key={estudiante._id + index}
                  className={`px-6 py-4 hover:bg-slate-50 transition-colors ${
                    posicion <= 3 ? "bg-gradient-to-r from-slate-50 to-transparent" : ""
                  }`}
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-1 text-center">
                      <span className={`text-2xl font-bold ${getMedalColor(posicion)}`}>
                        {getMedalIcon(posicion)}
                      </span>
                    </div>
                    <div className="col-span-3">
                      <p className="font-semibold text-slate-800">
                        {estudiante.id_estudiante?.nombre} {estudiante.id_estudiante?.apellido}
                      </p>
                    </div>
                    <div className="col-span-2 text-center">
                      <span className="text-slate-600">{estudiante.id_grado?.nombre}</span>
                    </div>
                    <div className="col-span-3 text-center">
                      <span className="text-slate-600">{estudiante.id_materia?.nombre}</span>
                    </div>
                    <div className="col-span-2 text-center">
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold text-lg">
                        {estudiante.puntos}
                      </span>
                    </div>
                    <div className="col-span-1 text-center">
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                        {estudiante.nivel}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

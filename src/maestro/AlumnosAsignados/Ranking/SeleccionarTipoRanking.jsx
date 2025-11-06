// src/maestro/AlumnosAsignados/Ranking/SeleccionarTipoRanking.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listarGrados, getGradoById } from "../../../services/gradoService";

export default function SeleccionarTipoRanking() {
  const navigate = useNavigate();
  const [grados, setGrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarGrados();
  }, []);

  async function cargarGrados() {
    try {
      setLoading(true);
      setError("");
      const data = await listarGrados();
      setGrados(data);
    } catch (err) {
      setError(err.message || "Error al cargar los grados");
    } finally {
      setLoading(false);
    }
  }

  async function seleccionarGrado(idGrado) {
    try {
      // Obtener detalle del grado con sus materias
      const grado = await getGradoById(idGrado);

      // Navegar a la selección de materias y quizzes
      navigate("/maestro/alumnos/ranking/quiz", {
        state: {
          idGrado,
          materias: grado.id_materias || [],
        },
      });
    } catch (err) {
      alert("No se pudo cargar las materias del grado: " + err.message);
    }
  }

  function verRankingGeneral() {
    navigate("/maestro/alumnos/ranking/general");
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">
        Seleccionar Tipo de Ranking
      </h2>

      {/* Botón para ver ranking general */}
      <div className="mb-8">
        <button
          onClick={verRankingGeneral}
          className="w-full p-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow transition-all duration-200"
        >
          Ver Ranking General
        </button>
      </div>

      {loading && <p>Cargando grados...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && grados.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {grados.map((grado) => (
            <button
              key={grado._id || grado.id}
              onClick={() => seleccionarGrado(grado._id || grado.id)}
              className="bg-white border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 rounded-lg p-6 transition-all duration-200 text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-indigo-100 group-hover:bg-indigo-200 flex items-center justify-center">
                  <span className="text-xl font-bold text-indigo-600">
                    {grado.nombre?.charAt(0) || "G"}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">
                    {grado.nombre}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {grado.id_materias?.length || 0} materias
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
// src/components/materia/Materia.jsx
import { useEffect, useState } from "react";
import { getMaestroByUsuarioId, getMaestroById, getQuizzesPorEstado } from "../../services/maestroService";

const Materia = () => {
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [materiaSeleccionadaId, setMateriaSeleccionadaId] = useState(null);
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return console.error("No hay token guardado");

        const payload = JSON.parse(atob(token.split(".")[1]));
        const userId = payload?.sub;
        if (!userId) return console.error("No se encontró userId en token");

        const maestroBasico = await getMaestroByUsuarioId(userId);
        if (!maestroBasico?._id) return;

        const maestroCompleto = await getMaestroById(maestroBasico._id);

        const listaMaterias = [];
        maestroCompleto.grado_materias.forEach((gm) => {
          const grado = gm.id_grado?.nombre || "Sin nombre de grado";
          if (Array.isArray(gm.id_materia)) {
            gm.id_materia.forEach((mat) => {
              listaMaterias.push({
                id: mat._id,
                nombre: mat.nombre,
                grado: grado,
                gradoId: gm.id_grado?._id,
              });
            });
          }
        });

        setMaterias(listaMaterias);
      } catch (error) {
        console.error("Error al obtener materias:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMaterias();
  }, []);

  const handleClickMateria = (id) => {
    setMateriaSeleccionadaId(id);
    console.log("Materia seleccionada:", id);
  };

  const handleEstadoClick = async (estado, id_materia, gradoId) => {
    try {
      const data = await getQuizzesPorEstado(estado, gradoId, id_materia);
      setQuizzes(data);
      setMateriaSeleccionadaId(id_materia);
    } catch (err) {
      console.error("Error al obtener quizzes:", err);
      setQuizzes([]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-blue-500"></div>
        <p className="ml-3 text-gray-600 font-medium">Cargando materias...</p>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 font-sans">
      <h1 className="text-3xl font-bold text-indigo-700 mb-6 text-center">
        📘 Materias Asignadas
      </h1>

      {materias.length === 0 ? (
        <p className="text-center text-gray-600 text-lg">No tienes materias asignadas.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {materias.map((materia, index) => (
            <div
              key={materia.id || index}
              className={`bg-gradient-to-br from-white to-indigo-50 shadow-xl rounded-3xl p-6 transition transform duration-300 border border-indigo-200 hover:shadow-2xl hover:scale-105 hover:rotate-[1deg] ${
                materiaSeleccionadaId === materia.id ? "ring-4 ring-indigo-400" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{getIconoMateria(materia.nombre)}</span>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-100 px-2 py-1 rounded-full">
                  {materia.grado}
                </span>
              </div>
              <h3 className="text-xl font-bold text-indigo-900 mb-3">{materia.nombre}</h3>
              <p className="text-sm text-indigo-600 mb-5">ID: {materia.id}</p>

              {/* Botones de estado */}
              <div className="flex flex-wrap justify-start gap-3 mt-3">
                <button
                  onClick={() => handleEstadoClick("disponible", materia.id, materia.gradoId)}
                  className="flex-1 min-w-[90px] max-w-[120px] bg-gradient-to-r from-green-400 to-green-600 text-white px-4 py-2 rounded-2xl shadow-lg hover:scale-105 transition transform duration-300 font-semibold text-center"
                >
                  Disponible
                </button>
                <button
                  onClick={() => handleEstadoClick("publicado", materia.id, materia.gradoId)}
                  className="flex-1 min-w-[90px] max-w-[120px] bg-gradient-to-r from-blue-400 to-blue-600 text-white px-4 py-2 rounded-2xl shadow-lg hover:scale-105 transition transform duration-300 font-semibold text-center"
                >
                  Publicado
                </button>
                <button
                  onClick={() => handleEstadoClick("finalizado", materia.id, materia.gradoId)}
                  className="flex-1 min-w-[90px] max-w-[120px] bg-gradient-to-r from-gray-400 to-gray-600 text-white px-4 py-2 rounded-2xl shadow-lg hover:scale-105 transition transform duration-300 font-semibold text-center"
                >
                  Finalizado
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resultados de quizzes */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-indigo-700 mb-6 text-center">📄 Quizzes</h2>
        {quizzes.length === 0 ? (
          <p className="text-center !text-black font-medium">No hay quizzes para la materia seleccionada.</p>
        ) : (
          <div className="space-y-6">
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-gradient-to-br from-white to-indigo-50 p-5 rounded-3xl shadow-lg border border-indigo-200 !text-black animate-fadeIn"
              >
                <h3 className="text-lg font-bold !text-black mb-2">{quiz.nombre}</h3>
                <p className="text-sm !text-black mb-1">
                  Estado: <span className="font-medium !text-black">{quiz.estado}</span>
                </p>
                <p className="text-sm !text-black mb-1">Modo: {quiz.modo}</p>
                <p className="text-sm !text-black mb-1">
                  Preguntas: {quiz.preguntas?.length || 0}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const getIconoMateria = (nombre) => {
  const iconos = {
    Matemáticas: "📐",
    Matemática: "📐",
    Ciencias: "🔬",
    "Ciencias Naturales": "🧪",
    Sociales: "🌍",
    "Estudios Sociales": "🏛️",
    Lenguaje: "📖",
    "Comunicación y Lenguaje": "🗣️",
    Informática: "💻",
    Computación: "🖥️",
    Inglés: "🌐",
  };
  return iconos[nombre] || "📚";
};

export default Materia;

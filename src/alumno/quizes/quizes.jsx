import { useParams, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { getQuizzesPendientesMateria } from "../../services/estudianteService";
import { getEstudianteByUsuarioId, getEstudianteById } from "../../services/estudianteService";
import { motion, AnimatePresence } from "framer-motion";
import "./quizes.css";

export default function Quizes() {
  const { materiaId } = useParams();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState("todo");
  const [idEstudiante, setIdEstudiante] = useState(null);

  useEffect(() => {
    async function obtenerIdEstudiante() {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.log("No token found");
          return;
        }

        const payload = JSON.parse(atob(token.split(".")[1]));
        const userId = payload?.sub;
        if (!userId) {
          console.log("No userId found");
          return;
        }

        const estudianteData = await getEstudianteByUsuarioId(userId);
        const estudianteId = estudianteData?._id;
        if (!estudianteId) {
          console.log("No estudianteId found");
          return;
        }

        setIdEstudiante(estudianteId);
      } catch (err) {
        console.error("Error obteniendo idEstudiante:", err);
      }
    }

    obtenerIdEstudiante();
  }, []);

  useEffect(() => {
    async function cargarQuizzes() {
      try {
        setLoading(true);
        if (!materiaId || !idEstudiante) {
          console.log("Faltan materiaId o idEstudiante");
          setQuizzes([]);
          return;
        }

        const data = await getQuizzesPendientesMateria(idEstudiante, materiaId);
        console.log("Datos de la API:", data); // Depuración
        setQuizzes(Array.isArray(data) ? data : []); // Asegura que sea un array
      } catch (err) {
        console.error("Error cargando quizzes pendientes:", err);
        setQuizzes([]); // Forzar array vacío en caso de error
      } finally {
        setLoading(false);
      }
    }

    if (idEstudiante) {
      cargarQuizzes();
    }
  }, [materiaId, idEstudiante]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[200px] text-lg font-semibold text-gray-600">
        Cargando quizzes...
      </div>
    );
  }

  // 🔹 Filtro actualizado: usa "modo" (no "nivel")
  const quizzesFiltrados = quizzes.filter((q) => {
    if (filtro === "basicos") return q.modo === "basico";
    if (filtro === "avanzados") return q.modo === "avanzado";
    return true; // Muestra todos
  });

  return (
    <div className="quizes-container p-4">
      <h2 className="text-2xl font-bold mb-4">Quizzes Pendientes</h2>

      {/* Botones de filtro */}
      <div className="quizes-buttons flex gap-2 mb-6">
        <button
          className={filtro === "todo" ? "active" : ""}
          onClick={() => setFiltro("todo")}
        >
          Todo
        </button>
        <button
          className={filtro === "basicos" ? "active" : ""}
          onClick={() => setFiltro("basicos")}
        >
          Test Básicos
        </button>
        <button
          className={filtro === "avanzados" ? "active" : ""}
          onClick={() => setFiltro("avanzados")}
        >
          Test Avanzados
        </button>
      </div>

      {/* Grid de quizzes con animación */}
      <div className="quizes-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {quizzesFiltrados.length > 0 ? (
            quizzesFiltrados.map((q) => (
              <motion.div
                key={q._id}
                className="quizes-card bg-white rounded-2xl shadow-md p-6 flex flex-col justify-between"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-xl font-bold text-gray-800 mb-2">{q.nombre}</h3>
                <p className="text-gray-500 mb-4">
                  {q.descripcion || "Este quiz está pendiente por realizar."}
                </p>
                <NavLink
                  to={`/alumno/materias/${materiaId}/quizes/${q._id}`}
                  className="inline-block text-center bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:scale-105 transition-transform duration-200"
                >
                  Ir al Quiz
                </NavLink>
              </motion.div>
            ))
          ) : (
            <div className="flex justify-center items-center w-full col-span-full text-lg font-medium text-red-500">
              No hay quizzes pendientes para esta materia.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

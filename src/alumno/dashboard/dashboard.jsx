import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getQuizzesPendientes,
  getEstudianteByUsuarioId,
} from "../../services/estudianteService";

function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const idUsuario = user?._id;
        if (!idUsuario) throw new Error("Usuario no autenticado");

        const estudiante = await getEstudianteByUsuarioId(idUsuario);
        const idEstudiante = estudiante?._id;
        if (!idEstudiante) throw new Error("No se encontró el estudiante");

        const data = await getQuizzesPendientes(idEstudiante);
        setQuizzes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error al obtener los quizzes pendientes:", err);
        setError(err.message || "No se pudieron cargar los quizzes");
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500 text-lg font-semibold">
        Cargando quizzes pendientes...
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-4xl font-extrabold mb-8 text-orange-500 text-center drop-shadow-lg">
        Quizzes Pendientes
      </h1>

      {error && (
        <p className="text-red-600 font-medium mb-6 bg-red-100 p-3 rounded-xl shadow-md text-center">
          {error}
        </p>
      )}

      {quizzes.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quizzes.map((quiz) => (
            <li
              key={quiz._id}
              className="p-5 bg-gradient-to-br from-orange-200 to-orange-100 hover:from-orange-300 hover:to-orange-200 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <h2 className="font-bold text-xl mb-2 text-orange-700">
                {quiz.nombre}
              </h2>
              {quiz.descripcion && (
                <p className="text-gray-700 mb-4">{quiz.descripcion}</p>
              )}

              <button
                onClick={() =>
                  navigate(
                    `/alumno/materias/${quiz.id_materia}/quizes/${quiz._id}`
                  )
                }
                className="w-full py-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white font-semibold rounded-xl shadow-md hover:from-orange-500 hover:to-orange-600 transition-all duration-300"
              >
                Ir al quiz
              </button>
            </li>
          ))}
        </ul>
      ) : (
        !error && (
          <div className="text-black font-medium text-center mt-10 ">
            ---- ¡No hay quizzes pendientes! -----
          </div>
        )
      )}
    </div>
  );
}

export default Dashboard;

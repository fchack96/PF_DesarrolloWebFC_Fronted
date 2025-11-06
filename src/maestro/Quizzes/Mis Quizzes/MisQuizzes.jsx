import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listarQuizzes } from "../../../services/quizzesService"; // Ajusta ruta si hace falta
import "./misquizzes.css";

export default function MisQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await listarQuizzes();
        setQuizzes(data);
      } catch (error) {
        console.error("Error al cargar quizzes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  return (
    <div className="misquizzes-container">
      <h1 className="misquizzes-title">Mis Quizzes</h1>
      {loading ? (
        <p className="loading-text">Cargando quizzes...</p>
      ) : quizzes.length === 0 ? (
        <p className="no-quizzes">No tienes quizzes creados.</p>
      ) : (
        <div className="quizzes-grid">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="quiz-card"
              onClick={() => navigate(`/maestro/quiz/${quiz._id}`)}
            >
              <h2 className="quiz-name">{quiz.nombre}</h2>
              <p className="quiz-info">
                Preguntas: {quiz.preguntas.length}
              </p>
              <p className="quiz-info">
                Materia: {quiz.id_materia?.nombre || "Sin asignar"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

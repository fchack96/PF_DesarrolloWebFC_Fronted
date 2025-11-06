// src/maestro/Quizzes/quizz.jsx

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { listarQuizzes } from "../../services/quizzesService";
import "./quizz.css";

const QuizzDashboard = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarQuizzes();
  }, []);

  const cargarQuizzes = async () => {
    try {
      const data = await listarQuizzes();
      
      // Filtrar solo los quizzes del maestro actual
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const idMaestro = user?._id || user?.id;
      
      const quizzesDelMaestro = data.filter(quiz => {
        const quizMaestroId = quiz.id_maestro?._id || quiz.id_maestro;
        return quizMaestroId === idMaestro;
      });
      
      setQuizzes(quizzesDelMaestro);
    } catch (error) {
      console.error("Error al cargar los quizzes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCrearQuiz = () => {
    navigate("/maestro/quiz/crear");
  };

  const handleVerQuizzes = () => {
    navigate("/maestro/quiz/misquiz");
  };

  return (
    <div className="quizz-dashboard-container">
      <h1 className="dashboard-title">Dashboard de Quizzes</h1>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando quizzes...</p>
        </div>
      ) : (
        <>
          <div className="quizzes-preview">
            <div className="preview-header">
              <h2>Tus Quizzes Recientes</h2>
              <span className="quiz-count">{quizzes.length} quizzes creados</span>
            </div>

            {quizzes.length > 0 ? (
              <div className="quizzes-grid-dashboard">
                {quizzes.slice(0, 6).map((quiz) => (
                  <div
                    key={quiz._id}
                    className="quiz-card-dashboard"
                    onClick={() => navigate(`/maestro/quiz/detalle/${quiz._id}`)}
                  >
                    <div className="quiz-card-header-dashboard">
                      <h3>{quiz.nombre}</h3>
                      <span className={`badge-dashboard ${quiz.activo ? 'activo' : 'inactivo'}`}>
                        {quiz.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    
                    <div className="quiz-card-info">
                      <div className="info-row">
                        <span className="info-icon">📚</span>
                        <span>{quiz.id_materia?.nombre || 'N/A'}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-icon">🎓</span>
                        <span>{quiz.id_grado?.nombre || 'N/A'}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-icon">❓</span>
                        <span>{quiz.preguntas?.length || 0} preguntas</span>
                      </div>
                    </div>

                    <div className="quiz-card-footer-dashboard">
                      <button 
                        className="btn-ver-mas"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/maestro/quiz/detalle/${quiz._id}`);
                        }}
                      >
                        Ver detalles →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-dashboard">
                <div className="empty-icon">📝</div>
                <h3>No tienes quizzes aún</h3>
                <p>Crea tu primer quiz para comenzar</p>
              </div>
            )}
          </div>

          <div className="actions-container">
            <button onClick={handleCrearQuiz} className="btn-action primary">
              <span className="btn-icon">➕</span>
              Crear Nuevo Quiz
            </button>

            <button onClick={handleVerQuizzes} className="btn-action secondary">
              <span className="btn-icon">📋</span>
              Ver Todos los Quizzes
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default QuizzDashboard;
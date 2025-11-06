import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getQuizzById, actualizarQuiz } from "../../services/quizzesService";
import "./DetalleQuiz.css";

const DetalleQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    cargarQuiz();
  }, [id]);

  const cargarQuiz = async () => {
    try {
      setIsLoading(true);
      const data = await getQuizzById(id);
      setQuiz(data);
    } catch (error) {
      console.error("Error al cargar el quiz:", error);
      toast.error("Error al cargar el quiz");
      navigate("/maestro/quiz/misquiz");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleActivo = async () => {
    try {
      await actualizarQuiz(id, { activo: !quiz.activo });
      toast.success(`Quiz ${!quiz.activo ? "activado" : "desactivado"} correctamente`);
      setQuiz({ ...quiz, activo: !quiz.activo });
    } catch (error) {
      console.error("Error al cambiar estado:", error);
      toast.error("Error al cambiar el estado del quiz");
    }
  };

  const handleEditar = () => {
    navigate(`/maestro/quiz/editar/${id}`);
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando quiz...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="error-container">
        <h2>Quiz no encontrado</h2>
        <button onClick={() => navigate("/maestro/quiz/misquiz")}>
          Volver a mis quizzes
        </button>
      </div>
    );
  }

  return (
    <div className="detalle-quiz-container">
      <div className="header-detalle">
        <button onClick={() => navigate("/maestro/quiz/misquiz")} className="btn-volver">
          ← Volver
        </button>
        <div className="header-actions">
          <button onClick={handleToggleActivo} className={`btn-toggle ${quiz.activo ? 'activo' : 'inactivo'}`}>
            {quiz.activo ? "Desactivar" : "Activar"}
          </button>
          <button onClick={handleEditar} className="btn-editar-header">
            Editar Quiz
          </button>
        </div>
      </div>

      <div className="quiz-header-info">
        <div className="quiz-title-section">
          <h1>{quiz.nombre}</h1>
          <span className={`badge-large ${quiz.activo ? "activo" : "inactivo"}`}>
            {quiz.activo ? "Activo" : "Inactivo"}
          </span>
        </div>

        <div className="quiz-meta-info">
          <div className="meta-item">
            <span className="meta-label">Materia:</span>
            <span className="meta-value">{quiz.id_materia?.nombre || "N/A"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Grado:</span>
            <span className="meta-value">{quiz.id_grado?.nombre || "N/A"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Modo:</span>
            <span className="meta-value capitalize">{quiz.modo || "Individual"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Estado:</span>
            <span className="meta-value capitalize">{quiz.estado || "Disponible"}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Total de preguntas:</span>
            <span className="meta-value">{quiz.preguntas?.length || 0}</span>
          </div>
        </div>
      </div>

      <div className="preguntas-section">
        <h2>Preguntas</h2>
        {quiz.preguntas && quiz.preguntas.length > 0 ? (
          quiz.preguntas.map((pregunta, index) => (
            <div key={index} className="pregunta-detalle-card">
              <div className="pregunta-detalle-header">
                <span className="pregunta-numero">Pregunta {index + 1}</span>
                <span className="pregunta-puntos">
                  {pregunta.experiencia_otorgada} puntos
                </span>
              </div>

              <div className="pregunta-texto">
                {pregunta.pregunta}
              </div>

              <div className="respuestas-lista">
                <p className="respuestas-titulo">Respuestas:</p>
                {pregunta.respuestas && pregunta.respuestas.map((respuesta, respIndex) => (
                  <div
                    key={respIndex}
                    className={`respuesta-item ${
                      respuesta === pregunta.respuesta_correcta ? "correcta" : ""
                    }`}
                  >
                    <span className="respuesta-letra">
                      {String.fromCharCode(65 + respIndex)}.
                    </span>
                    <span className="respuesta-texto">{respuesta}</span>
                    {respuesta === pregunta.respuesta_correcta && (
                      <span className="check-icon">✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-preguntas">
            <p>Este quiz no tiene preguntas aún.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetalleQuiz;
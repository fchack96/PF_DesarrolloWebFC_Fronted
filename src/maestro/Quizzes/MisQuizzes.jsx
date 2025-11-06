import { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { listarQuizzes, eliminarQuiz, publicarQuiz } from "../../services/quizzesService";
import "./MisQuizzes.css";

const MisQuizzes = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filtro, setFiltro] = useState("todos"); // todos, activo, inactivo
  const [filtroEstado, setFiltroEstado] = useState("todos"); // todos, disponible, pendiente, finalizado
  const [publicando, setPublicando] = useState({}); // loader individual
  const [quizzesPublicados, setQuizzesPublicados] = useState({}); // manejar quizzes ya publicados en frontend

  useEffect(() => {
    cargarQuizzes();
  }, []);

  const cargarQuizzes = async () => {
    try {
      setIsLoading(true);
      const data = await listarQuizzes();
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const idMaestro = user?._id || user?.id;
      const quizzesDelMaestro = data.filter(quiz => {
        const quizMaestroId = quiz.id_maestro?._id || quiz.id_maestro;
        return quizMaestroId === idMaestro;
      });
      setQuizzes(quizzesDelMaestro);
    } catch (error) {
      console.error("Error al cargar los quizzes:", error);
      toast.error("Error al cargar los quizzes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar el quiz "${nombre}"?`)) return;
    try {
      await eliminarQuiz(id);
      toast.success("Quiz eliminado correctamente");
      cargarQuizzes();
    } catch (error) {
      console.error("Error al eliminar quiz:", error);
      toast.error("Error al eliminar el quiz");
    }
  };

  const handleEditar = (id) => navigate(`/maestro/quiz/editar/${id}`);
  const handleVerDetalle = (id) => navigate(`/maestro/quiz/detalle/${id}`);

  const handlePublicar = async (quizId) => {
    try {
      setPublicando(prev => ({ ...prev, [quizId]: true }));
      const data = await publicarQuiz(quizId);
      toast.success(data.message);
      setQuizzesPublicados(prev => ({ ...prev, [quizId]: true }));
    } catch (error) {
      console.error(error);
      toast.error(error.message);
      setPublicando(prev => ({ ...prev, [quizId]: false }));
    }
  };

  // Aplicar filtros de activo/inactivo y por estado
  const quizzesFiltrados = quizzes
    .filter(quiz => {
      if (filtro === "todos") return true;
      if (filtro === "activo") return quiz.activo === true;
      if (filtro === "inactivo") return quiz.activo === false;
      return true;
    })
    .filter(quiz => {
      if (filtroEstado === "todos") return true;
      return quiz.estado?.toLowerCase() === filtroEstado;
    });

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando quizzes...</p>
      </div>
    );
  }

  return (
    <div className="mis-quizzes-container">
      <div className="header-section">
        <h1 className="page-title">Mis Quizzes</h1>
        <button
          onClick={() => navigate("/maestro/quiz/crear")}
          className="btn-crear-nuevo"
        >
          + Crear Nuevo Quiz
        </button>
      </div>

      {/* Filtros por activo/inactivo */}
      <div className="filtros-section">
        <button className={`filtro-btn ${filtro === "todos" ? "active" : ""}`} onClick={() => setFiltro("todos")}>
          Todos ({quizzes.length})
        </button>
        <button className={`filtro-btn ${filtro === "activo" ? "active" : ""}`} onClick={() => setFiltro("activo")}>
          Activos ({quizzes.filter(q => q.activo).length})
        </button>
        <button className={`filtro-btn ${filtro === "inactivo" ? "active" : ""}`} onClick={() => setFiltro("inactivo")}>
          Inactivos ({quizzes.filter(q => !q.activo).length})
        </button>
      </div>

      {/* 🔹 Filtro por estado */}
      <div className="filtros-estado-section">
        <button className={`filtro-btn ${filtroEstado === "todos" ? "active" : ""}`} onClick={() => setFiltroEstado("todos")}>
          Todos
        </button>
        <button className={`filtro-btn ${filtroEstado === "disponible" ? "active" : ""}`} onClick={() => setFiltroEstado("disponible")}>
          Disponible
        </button>
        <button className={`filtro-btn ${filtroEstado === "pendiente" ? "active" : ""}`} onClick={() => setFiltroEstado("pendiente")}>
          Pendiente
        </button>
        <button className={`filtro-btn ${filtroEstado === "finalizado" ? "active" : ""}`} onClick={() => setFiltroEstado("finalizado")}>
          Finalizado
        </button>
      </div>

      {quizzesFiltrados.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No hay quizzes {filtro !== "todos" ? filtro + "s" : ""}</h3>
          <p>
            {filtro === "todos"
              ? "Crea tu primer quiz para comenzar"
              : `No tienes quizzes ${filtro}s en este momento`}
          </p>
          {filtro === "todos" && (
            <button onClick={() => navigate("/maestro/quiz/crear")} className="btn-crear-primero">
              Crear mi primer quiz
            </button>
          )}
        </div>
      ) : (
        <div className="quizzes-grid">
          {quizzesFiltrados.map(quiz => {
            let bgColor = "";
            if (quiz.estado?.toLowerCase() === "disponible") bgColor = "#FFF4CC"; // amarillo claro
            else if (quiz.estado?.toLowerCase() === "pendiente") bgColor = "#CCE5FF"; // azul
            else if (quiz.estado?.toLowerCase() === "finalizado") bgColor = "#6FCF97"; // verde

            return (
              <div key={quiz._id} className="quiz-card" style={{ backgroundColor: bgColor }}>
                <div className="quiz-card-header">
                  <h3 className="quiz-nombre">{quiz.nombre}</h3>
                  <span className={`badge ${quiz.activo ? "activo" : "inactivo"}`}>
                    {quiz.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>

                <div className="quiz-info">
                  <div className="info-item"><span className="info-label">Materia:</span><span className="info-value">{quiz.id_materia?.nombre || "N/A"}</span></div>
                  <div className="info-item"><span className="info-label">Grado:</span><span className="info-value">{quiz.id_grado?.nombre || "N/A"}</span></div>
                  <div className="info-item"><span className="info-label">Preguntas:</span><span className="info-value">{quiz.preguntas?.length || 0}</span></div>
                  <div className="info-item"><span className="info-label">Modo:</span><span className="info-value capitalize">{quiz.modo || "Individual"}</span></div>
                  <div className="info-item"><span className="info-label">Estado:</span><span className="info-value capitalize">{quiz.estado || "disponible"}</span></div>
                </div>

                <div className="quiz-card-footer">
                  <button onClick={() => handleVerDetalle(quiz._id)} className="btn-detalle" title="Ver detalles">Ver Detalles</button>
                  <button onClick={() => handleEditar(quiz._id)} className="btn-editar" title="Editar quiz">Editar</button>
                  <button onClick={() => handleEliminar(quiz._id, quiz.nombre)} className="btn-eliminar" title="Eliminar quiz">Eliminar</button>

                  {quiz.estado?.toLowerCase() === "disponible" && !quizzesPublicados[quiz._id] && (
                    <button
                      onClick={() => handlePublicar(quiz._id)}
                      className="btn-publicar"
                      disabled={publicando[quiz._id]}
                    >
                      {publicando[quiz._id] ? "Publicando..." : "Publicar"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MisQuizzes;

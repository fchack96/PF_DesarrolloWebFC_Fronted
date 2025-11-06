// src/pages/dashboard/Dashboard.jsx
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import { getMaestroByUsuarioId, getMaestroById } from "../../services/maestroService";
import { listarQuizzes } from "../../services/quizzesService";
import "./dashboard.css";

let gradoSeleccionadoId = null; // Variable global para usar en otras vistas

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [maestroInfo, setMaestroInfo] = useState(null);
  const [stats, setStats] = useState({
    quizzesCreados: 0,
    gradosAsignados: 0,
    materiasImpartidas: 0,
    estudiantesTotal: 0
  });
  const [randomAdvice, setRandomAdvice] = useState("");

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    try {
      setLoading(true);

      const usuario = getCurrentUser();
      if (!usuario?._id) {
        toast.error("No se encontró información del usuario");
        return;
      }

      const maestroBasico = await getMaestroByUsuarioId(usuario._id);
      if (!maestroBasico?._id) {
        toast.error("No se encontró información del maestro");
        return;
      }

      const maestroCompleto = await getMaestroById(maestroBasico._id);
      if (!maestroCompleto || maestroCompleto.message) {
        toast.error(maestroCompleto?.message || "Error al cargar maestro");
        return;
      }

      setMaestroInfo({
        nombre: maestroCompleto.nombre,
        apellido: maestroCompleto.apellido,
        nombreCompleto: `${maestroCompleto.nombre} ${maestroCompleto.apellido}`
      });

      // Guardar el primer id de grado como variable global
      if (maestroCompleto.grado_materias && maestroCompleto.grado_materias.length > 0) {
        gradoSeleccionadoId = maestroCompleto.grado_materias[0].id_grado?._id || null;
      }

      const todosLosQuizzes = await listarQuizzes();
      const quizzesDelMaestro = todosLosQuizzes.filter(quiz => {
        const idMaestroQuiz = quiz.id_maestro?._id || quiz.id_maestro;
        return idMaestroQuiz === maestroCompleto._id;
      });

      const materiasUnicas = new Set();
      maestroCompleto.grado_materias.forEach((gm) => {
        if (gm.grado_completo && gm.id_grado?.id_materias) {
          gm.id_grado.id_materias.forEach(m => materiasUnicas.add(m._id || m));
        } else if (Array.isArray(gm.id_materia)) {
          gm.id_materia.forEach((m) => materiasUnicas.add(m._id || m));
        }
      });

      setStats({
        quizzesCreados: quizzesDelMaestro.length,
        gradosAsignados: maestroCompleto.grado_materias.length,
        materiasImpartidas: materiasUnicas.size,
        estudiantesTotal: 0
      });

    } catch (error) {
      console.error("❌ ERROR:", error);
      toast.error(error.message || "Error al cargar el dashboard");
    } finally {
      setLoading(false);
    }
  };

  const getRandomAdvice = () => {
    const adviceList = [
      "Intenta usar juegos educativos para hacer que el aprendizaje sea más divertido.",
      "Haz preguntas abiertas para fomentar la participación activa de los estudiantes.",
      "Establece metas claras y alcanzables para tus estudiantes.",
      "Haz uso de recursos digitales para complementar tus clases presenciales.",
      "Recuerda que el feedback positivo motiva a los estudiantes a mejorar.",
      "Los proyectos colaborativos fomentan el aprendizaje significativo.",
      "Organiza tus lecciones de manera que siempre haya espacio para la creatividad."
    ];
    const randomIndex = Math.floor(Math.random() * adviceList.length);
    setRandomAdvice(adviceList[randomIndex]);
  };

  useEffect(() => { getRandomAdvice(); }, []);

  const handleCrearQuiz = () => navigate("/maestro/quiz/crear");
  const handleVerMisQuizzes = () => navigate("/maestro/quiz/misquiz");
  const handleVerAlumnos = () => navigate("/maestro/alumnos/ver");

  if (loading) {
    return (
      <div className="dashboard-wrapper">
        <div className="loading-state">
          <div className="spinner-dash"></div>
          <p>Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <div className="welcome-header">
        <div className="welcome-content">
          <h1 className="welcome-title">¡Bienvenido, {maestroInfo?.nombre || 'Maestro'}! 👋</h1>
          <p className="welcome-subtitle">Gestiona tus clases y crea nuevos quizzes para tus estudiantes</p>
        </div>
        <div className="welcome-avatar">
          <div className="avatar-circle">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 5C13.66 5 15 6.34 15 8C15 9.66 13.66 11 12 11C10.34 11 9 9.66 9 8C9 6.34 10.34 5 12 5ZM12 19.2C9.5 19.2 7.29 17.92 6 15.98C6.03 13.99 10 12.9 12 12.9C13.99 12.9 17.97 13.99 18 15.98C16.71 17.92 14.5 19.2 12 19.2Z"/>
            </svg>
          </div>
          <span className="role-badge">Maestro</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon-bg">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L1 7L5 9.18V17.18L12 21L19 17.18V9.18L21 8.09V17H23V7L12 2ZM18.82 7L12 10.72L5.18 7L12 3.28L18.82 7Z"/>
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-label">Quizzes Creados</p>
            <h3 className="stat-value">{stats.quizzesCreados}</h3>
            <p className="stat-change">Total de evaluaciones</p>
          </div>
        </div>

        <div className="stat-card stat-green">
          <div className="stat-icon-bg">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM9 17H7V10H9V17ZM13 17H11V7H13V17ZM17 17H15V13H17V17Z"/>
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-label">Grados Asignados</p>
            <h3 className="stat-value">{stats.gradosAsignados}</h3>
            <p className="stat-change">Niveles educativos</p>
          </div>
        </div>

        <div className="stat-card stat-yellow">
          <div className="stat-icon-bg">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7V17H4V9.16L12 13.57L22 8.09L12 2ZM4.63 8L12 11.82L19.37 8L12 4.18L4.63 8ZM22 10.09V17C22 18.66 17.52 20 12 20C6.48 20 2 18.66 2 17V10.09L12 15.18L22 10.09Z"/>
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-label">Materias Impartidas</p>
            <h3 className="stat-value">{stats.materiasImpartidas}</h3>
            <p className="stat-change">Áreas de conocimiento</p>
          </div>
        </div>

        <div className="stat-card stat-purple">
          <div className="stat-icon-bg">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11C17.66 11 18.99 9.66 18.99 8C18.99 6.34 17.66 5 16 5C14.34 5 13 6.34 13 8C13 9.66 14.34 11 16 11ZM8 11C9.66 11 10.99 9.66 10.99 8C10.99 6.34 9.66 5 8 5C6.34 5 5 6.34 5 8C5 9.66 6.34 11 8 11ZM8 13C5.67 13 1 14.17 1 16.5V19H15V16.5C15 14.17 10.33 13 8 13ZM16 13C15.71 13 15.38 13.02 15.03 13.05C16.19 13.89 17 15.02 17 16.5V19H23V16.5C23 14.17 18.33 13 16 13Z"/>
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-label">Estudiantes</p>
            <h3 className="stat-value">{stats.estudiantesTotal}</h3>
            <p className="stat-change">Por calcular</p>
          </div>
        </div>
      </div>

      {/* Acciones Rápidas */}
      <div className="achievements-section">
        <div className="section-header">
          <div className="section-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
          </div>
          <div>
            <h2 className="section-title">Acciones Rápidas</h2>
            <p className="section-subtitle">Gestiona tus actividades</p>
          </div>
        </div>

        <div style={{padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          <button 
            onClick={handleCrearQuiz}
            style={{
              padding: '1rem',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              fontSize: '1rem'
            }}
          >
            ➕ Crear Nuevo Quiz
          </button>

          <button 
            onClick={handleVerMisQuizzes}
            style={{
              padding: '1rem',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              background: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              fontSize: '1rem'
            }}
          >
            📝 Ver Mis Quizzes
          </button>

          <button 
            onClick={handleVerAlumnos}
            style={{
              padding: '1rem',
              borderRadius: '12px',
              border: '2px solid #e5e7eb',
              background: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              fontSize: '1rem'
            }}
          >
            👥 Ver Alumnos
          </button>

          <div style={{
            marginTop: '1rem',
            padding: '1rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            border: '2px dashed #667eea50',
            textAlign: 'center'
          }}>
            <div style={{fontWeight: '600', color: '#667eea', marginBottom: '0.5rem'}}>
              💡 Consejo
            </div>
            <div style={{fontSize: '0.9rem', color: '#6b7280'}}>
              {randomAdvice}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { gradoSeleccionadoId }; // Exportamos para usar en otras vistas
export default Dashboard;

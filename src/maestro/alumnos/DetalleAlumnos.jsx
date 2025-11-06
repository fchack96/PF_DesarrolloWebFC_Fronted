import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getEstudianteById } from "../../services/estudianteService";
import "./DetalleAlumno.css";

export default function DetalleAlumno() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alumno, setAlumno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtroEstado, setFiltroEstado] = useState('todos');

  useEffect(() => {
    cargarDetalleAlumno();
  }, [id]);

  const cargarDetalleAlumno = async () => {
    try {
      setLoading(true);
      setError("");

      console.log(" Cargando detalles del alumno con ID:", id);

      const estudianteData = await getEstudianteById(id);
      console.log(" Datos básicos del estudiante:", estudianteData);

      if (!estudianteData) {
        throw new Error("No se encontraron datos del estudiante");
      }

      // Formatear los datos del alumno
      const alumnoFormateado = {
        _id: estudianteData._id,
        nombre: estudianteData.nombre || "Sin nombre",
        apellido: estudianteData.apellido || "Sin apellido",
        nombreCompleto: `${estudianteData.nombre || ""} ${estudianteData.apellido || ""}`.trim(),
        email: estudianteData.id_usuario?.correo || estudianteData.correo || "",
        grado: estudianteData.id_grado?.nombre || "",
        gradoId: estudianteData.id_grado?._id || null,
        activo: estudianteData.id_usuario?.activo !== false,
        avatar: `${estudianteData.nombre?.charAt(0) || "A"}${estudianteData.apellido?.charAt(0) || ""}`,
        experienciaTotal: estudianteData.experiencia_total || 0,
        nivel: estudianteData.nivel || 1,
        historialQuizzes: []
      };

      // Obtener el historial completo del estudiante
      try {
        const token = localStorage.getItem('token');
        
        let historialResponse = await fetch(
          `http://localhost:3001/api/estudiantes/${id}/historial-completo`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (!historialResponse.ok) {
          console.log(" Probando con endpoint alternativo de historial...");
          historialResponse = await fetch(
            `http://localhost:3001/api/historial-estudiantes`,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );
        }

        if (historialResponse.ok) {
          let historialData = await historialResponse.json();
          console.log("Historial obtenido:", historialData);

          if (Array.isArray(historialData)) {
            historialData = historialData.find(h => {
              const idHist = h.id_estudiante?._id || h.id_estudiante;
              return idHist === id || idHist?.toString() === id;
            });
          }

          console.log(" Historial del estudiante filtrado:", historialData);

          if (historialData?.id_historial_estudiante_quiz && Array.isArray(historialData.id_historial_estudiante_quiz)) {
            
            for (const historialQuiz of historialData.id_historial_estudiante_quiz) {
              try {
                let quizData = historialQuiz;

                if (typeof historialQuiz === 'string' || !historialQuiz.id_quiz) {
                  const quizId = historialQuiz._id || historialQuiz;
                  const quizResponse = await fetch(
                    `http://localhost:3001/api/historial-estudiante-quiz/${quizId}`,
                    {
                      headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                      }
                    }
                  );
                  
                  if (quizResponse.ok) {
                    quizData = await quizResponse.json();
                  }
                }

                if (quizData && quizData.preguntas_respuestas) {
                  let nombreQuiz = "Quiz sin nombre";
                  let nombreMateria = "Sin materia";

                  if (quizData.id_quiz) {
                    if (typeof quizData.id_quiz === 'object' && quizData.id_quiz.nombre) {
                      nombreQuiz = quizData.id_quiz.nombre;
                      
                      if (quizData.id_quiz.id_materia) {
                        if (typeof quizData.id_quiz.id_materia === 'object') {
                          nombreMateria = quizData.id_quiz.id_materia.nombre || "Sin materia";
                        } else {
                          try {
                            const materiaResponse = await fetch(
                              `http://localhost:3001/api/materias/${quizData.id_quiz.id_materia}`,
                              { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
                            );
                            if (materiaResponse.ok) {
                              const materiaData = await materiaResponse.json();
                              nombreMateria = materiaData.nombre || "Sin materia";
                            }
                          } catch (err) {
                            console.error("Error obteniendo materia:", err);
                          }
                        }
                      }
                    } else {
                      try {
                        const quizResponse = await fetch(
                          `http://localhost:3001/api/quizzes/${quizData.id_quiz}`,
                          { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
                        );
                        if (quizResponse.ok) {
                          const quizCompleto = await quizResponse.json();
                          nombreQuiz = quizCompleto.nombre || "Quiz sin nombre";
                          
                          if (quizCompleto.id_materia) {
                            if (typeof quizCompleto.id_materia === 'object') {
                              nombreMateria = quizCompleto.id_materia.nombre || "Sin materia";
                            } else {
                              try {
                                const materiaResponse = await fetch(
                                  `http://localhost:3001/api/materias/${quizCompleto.id_materia}`,
                                  { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
                                );
                                if (materiaResponse.ok) {
                                  const materiaData = await materiaResponse.json();
                                  nombreMateria = materiaData.nombre || "Sin materia";
                                }
                              } catch (err) {
                                console.error("Error obteniendo materia:", err);
                              }
                            }
                          }
                        }
                      } catch (err) {
                        console.error("Error obteniendo quiz completo:", err);
                      }
                    }
                  }

                  alumnoFormateado.historialQuizzes.push({
                    _id: quizData._id,
                    nombreQuiz: nombreQuiz,
                    materia: nombreMateria,
                    fecha: quizData.fecha_actividad || quizData.createdAt,
                    experienciaRecibida: quizData.experiencia_recibida || 0,
                    preguntasRespuestas: quizData.preguntas_respuestas || []
                  });
                }
              } catch (quizErr) {
                console.error(" Error procesando quiz individual:", quizErr);
              }
            }

            console.log(" Quizzes procesados:", alumnoFormateado.historialQuizzes);
          }
        } else {
          console.log(" No se pudo obtener el historial");
        }
      } catch (historialErr) {
        console.error("Error al cargar historial:", historialErr);
      }

      console.log(" Alumno formateado final:", alumnoFormateado);
      setAlumno(alumnoFormateado);

    } catch (err) {
      console.error(" Error al cargar el alumno:", err);
      setError(err.message || "Error al cargar el detalle del alumno");
      toast.error("Error al cargar el detalle del alumno");
    } finally {
      setLoading(false);
    }
  };

  const calcularEstadisticas = (preguntasRespuestas) => {
    const total = preguntasRespuestas.length;
    const correctas = preguntasRespuestas.filter(p => p.acertado).length;
    const incorrectas = total - correctas;
    const porcentaje = total > 0 ? Math.round((correctas / total) * 100) : 0;
    const aprobado = porcentaje >= 60;

    return { total, correctas, incorrectas, porcentaje, aprobado };
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "Sin fecha";
    
    try {
      const date = new Date(fecha);
      return date.toLocaleDateString('es-GT', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return "Fecha inválida";
    }
  };

  const getMateriaClass = (materia) => {
    const clases = {
      'Matemáticas': 'matematicas',
      'Ciencias Naturales': 'ciencias',
      'Lenguaje': 'lenguaje',
      'Estudios Sociales': 'sociales',
      'Inglés': 'ingles',
    };
    return clases[materia] || 'default';
  };

  const quizzesFiltrados = alumno?.historialQuizzes.filter(quiz => {
    if (filtroEstado === 'todos') return true;
    const stats = calcularEstadisticas(quiz.preguntasRespuestas);
    return filtroEstado === 'aprobado' ? stats.aprobado : !stats.aprobado;
  }) || [];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <p className="loading-text">Cargando información del estudiante...</p>
        </div>
      </div>
    );
  }

 if (error || !alumno) {
  return (
    <div className="error-container">
      <div className="error-card">
        <div className="error-icon">
          {/* Ícono SVG de advertencia */}
          <i className="fas fa-exclamation-triangle text-yellow-500 text-4xl"></i>  {/* Ícono de advertencia */}
        </div>
        <h3 className="error-titulo">Error al cargar</h3>
        <p className="error-mensaje">{error || "No se encontró el alumno"}</p>
        <button onClick={() => navigate(-1)} className="btn-error">
          Volver a la lista
        </button>
      </div>
    </div>
  );
}


  const estadisticasGenerales = {
    totalQuizzes: alumno.historialQuizzes.length,
    quizzesAprobados: alumno.historialQuizzes.filter(q => 
      calcularEstadisticas(q.preguntasRespuestas).aprobado
    ).length,
    promedioGeneral: alumno.historialQuizzes.length > 0 
      ? Math.round(
          alumno.historialQuizzes.reduce((acc, q) => 
            acc + calcularEstadisticas(q.preguntasRespuestas).porcentaje, 0
          ) / alumno.historialQuizzes.length
        )
      : 0
  };

  return (
    <div className="detalle-alumno-container">
      <div className="detalle-alumno-content">
        
        {/* Botón Volver */}
        <button onClick={() => navigate(-1)} className="btn-volver">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Volver a la lista
        </button>

        {/* Header del Estudiante */}
        <div className="estudiante-card">
          <div className="estudiante-header">
            <div className="estudiante-info">
              <div className="estudiante-avatar-wrapper">
                <div className="estudiante-avatar">
                  {alumno.avatar}
                </div>
                {alumno.activo && (
                  <div className="estudiante-activo-badge">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                  </div>
                )}
              </div>
              
              <div className="estudiante-detalles">
                <div className="estudiante-nombre-wrapper">
                  <h1 className="estudiante-nombre">{alumno.nombreCompleto}</h1>
                  <span className={`badge-estado ${alumno.activo ? 'activo' : 'inactivo'}`}>
                    {alumno.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="estudiante-contacto">
                  <div className="contacto-item">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d=""/>
                    </svg>
                    <span>{alumno.email}</span>
                  </div>
                  <div className="contacto-item">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d=""/>
                    </svg>
                    <span>{alumno.grado}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Estadísticas Rápidas */}
          <div className="estadisticas-rapidas">
            <div className="estadistica-item">
              <div className="estadistica-content">
                <div className="estadistica-icon blue">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <p className="estadistica-valor">{estadisticasGenerales.totalQuizzes}</p>
                  <p className="estadistica-label">Quizzes</p>
                </div>
              </div>
            </div>

            <div className="estadistica-item">
              <div className="estadistica-content">
                <div className="estadistica-icon green">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <p className="estadistica-valor">{estadisticasGenerales.quizzesAprobados}</p>
                  <p className="estadistica-label">Aprobados</p>
                </div>
              </div>
            </div>

            <div className="estadistica-item">
              <div className="estadistica-content">
                <div className="estadistica-icon amber">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                </div>
                <div>
                  <p className="estadistica-valor">{alumno.experienciaTotal}</p>
                  <p className="estadistica-label">XP</p>
                </div>
              </div>
            </div>

            <div className="estadistica-item">
              <div className="estadistica-content">
                <div className="estadistica-icon purple">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>
                  </svg>
                </div>
                <div>
                  <p className="estadistica-valor">{estadisticasGenerales.promedioGeneral}%</p>
                  <p className="estadistica-label">Promedio</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Historial de Quizzes */}
        <div className="historial-card">
          <div className="historial-header">
            <div className="historial-header-content">
              <div className="historial-titulo-wrapper">
                <div className="historial-icon">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div>
                  <h2 className="historial-titulo">Historial de Evaluaciones</h2>
                  <p className="historial-subtitulo">Registro completo de quizzes realizados</p>
                </div>
              </div>

              {/* Filtros */}
              <div className="filtros-wrapper">
                <button
                  onClick={() => setFiltroEstado('todos')}
                  className={`filtro-btn ${filtroEstado === 'todos' ? 'activo todos' : 'inactivo'}`}
                >
                  Todos ({alumno.historialQuizzes.length})
                </button>
                <button
                  onClick={() => setFiltroEstado('aprobado')}
                  className={`filtro-btn ${filtroEstado === 'aprobado' ? 'activo aprobado' : 'inactivo'}`}
                >
                  Aprobados ({estadisticasGenerales.quizzesAprobados})
                </button>
                <button
                  onClick={() => setFiltroEstado('reprobado')}
                  className={`filtro-btn ${filtroEstado === 'reprobado' ? 'activo reprobado' : 'inactivo'}`}
                >
                  Reprobados ({estadisticasGenerales.totalQuizzes - estadisticasGenerales.quizzesAprobados})
                </button>
              </div>
            </div>
          </div>

          {/* Lista de Quizzes */}
          <div className="quizzes-lista">
            {quizzesFiltrados.length === 0 ? (
              <div className="quiz-vacio">
                <div className="quiz-vacio-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <h3>No hay quizzes</h3>
                <p>
                  {filtroEstado === 'todos' 
                    ? 'Este estudiante aún no ha completado ninguna evaluación' 
                    : `No se encontraron quizzes ${filtroEstado === 'aprobado' ? 'aprobados' : 'reprobados'}`}
                </p>
              </div>
            ) : (
              <>
                {quizzesFiltrados.map((quiz) => {
                  const stats = calcularEstadisticas(quiz.preguntasRespuestas);
                  
                  return (
                    <div key={quiz._id} className="quiz-card">
                      {/* Header del Quiz */}
                      <div className="quiz-header">
                        <div className="quiz-info-wrapper">
                          <div className={`quiz-materia-icon ${getMateriaClass(quiz.materia)}`}>
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/>
                            </svg>
                          </div>
                          
                          <div className="quiz-detalles">
                            <h3 className="quiz-nombre">{quiz.nombreQuiz}</h3>
                            <div className="quiz-badges">
                              <span className={`quiz-badge ${getMateriaClass(quiz.materia)}`}>
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z"/>
                                </svg>
                                {quiz.materia}
                              </span>
                              <span className="quiz-badge fecha">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                </svg>
                                {formatearFecha(quiz.fecha)}
                              </span>
                              <span className="quiz-badge xp">
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                </svg>
                                +{quiz.experienciaRecibida} XP
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <span className={`quiz-estado-badge ${stats.aprobado ? 'aprobado' : 'reprobado'}`}>
                          {stats.aprobado ? '✓ Aprobado' : '✗ Reprobado'}
                        </span>
                      </div>

                      {/* Gráfico de resultado */}
                      <div className="progreso-wrapper">
                        <div className="progreso-header">
                          <span className="progreso-label">Calificación Final</span>
                          <span className={`progreso-porcentaje ${stats.aprobado ? 'aprobado' : 'reprobado'}`}>
                            {stats.porcentaje}%
                          </span>
                        </div>
                        <div className="progreso-barra">
                          <div 
                            className={`progreso-fill ${stats.aprobado ? 'aprobado' : 'reprobado'}`}
                            style={{ width: `${stats.porcentaje}%` }}
                          ></div>
                        </div>
                        <div className="progreso-marcadores">
                          <span>0%</span>
                          <span className="aprobacion">60% (Aprobación)</span>
                          <span>100%</span>
                        </div>
                      </div>

                      {/* Estadísticas detalladas */}
                      <div className="estadisticas-detalladas">
                        <div className="estadistica-detalle total">
                          <div className="estadistica-detalle-content">
                            <div className="estadistica-detalle-icon blue">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd"/>
                              </svg>
                            </div>
                            <div>
                              <p className="estadistica-detalle-valor">{stats.total}</p>
                              <p className="estadistica-detalle-label">Total de Preguntas</p>
                            </div>
                          </div>
                        </div>

                        <div className="estadistica-detalle correctas">
                          <div className="estadistica-detalle-content">
                            <div className="estadistica-detalle-icon green">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a11 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                              </svg>
                            </div>
                            <div>
                              <p className="estadistica-detalle-valor">{stats.correctas}</p>
                              <p className="estadistica-detalle-label">Respuestas Correctas</p>
                            </div>
                          </div>
                        </div>

                        <div className="estadistica-detalle incorrectas">
                          <div className="estadistica-detalle-content">
                            <div className="estadistica-detalle-icon red">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                              </svg>
                            </div>
                            <div>
                              <p className="estadistica-detalle-valor">{stats.incorrectas}</p>
                              <p className="estadistica-detalle-label">Respuestas Incorrectas</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Desglose de preguntas */}
                      <div className="desglose-wrapper">
                        <div className="desglose-header">
                          <h4 className="desglose-titulo">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                            </svg>
                            Desglose de Respuestas
                          </h4>
                          <span className="desglose-contador">
                            {stats.correctas}/{stats.total} correctas
                          </span>
                        </div>

                        <div className="desglose-grid">
                          {quiz.preguntasRespuestas.map((pregunta, idx) => (
                            <div
                              key={idx}
                              className={`pregunta-item ${pregunta.acertado ? 'correcta' : 'incorrecta'}`}
                              title={`Pregunta ${pregunta.id_pregunta}: ${pregunta.acertado ? 'Correcta' : 'Incorrecta'}`}
                            >
                              {pregunta.acertado ? (
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                                </svg>
                              ) : (
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                                </svg>
                              )}
                              
                              {/* Tooltip */}
                              <div className={`pregunta-tooltip ${pregunta.acertado ? 'correcta' : 'incorrecta'}`}>
                                Pregunta {pregunta.id_pregunta}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="desglose-leyenda">
                          <div className="leyenda-item">
                            <div className="leyenda-cuadro correcta">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                              </svg>
                            </div>
                            <span className="leyenda-texto">Correcta</span>
                          </div>
                          <div className="leyenda-item">
                            <div className="leyenda-cuadro incorrecta">
                              <svg fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                              </svg>
                            </div>
                            <span className="leyenda-texto">Incorrecta</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
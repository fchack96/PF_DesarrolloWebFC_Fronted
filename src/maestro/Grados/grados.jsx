import { useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { getMaestroByUsuarioId, getMaestroById } from "../../services/maestroService";
import { getCurrentUser } from "../../services/authService";
import { GradoContext } from "../../context/GradoContext"; // Ajustada la ruta
import "./Grados.css";

const Grados = () => {
  const { selectedGradoId, setSelectedGradoId } = useContext(GradoContext);
  const [grados, setGrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    activos: 0,
    ultimoAgregado: "N/A",
  });

  useEffect(() => {
    cargarGradosDelMaestro();
  }, []);

  const cargarGradosDelMaestro = async () => {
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

      if (maestroCompleto?.grado_materias) {
        const gradosProcesados = maestroCompleto.grado_materias.map((grado, index) => ({
          id: index + 1,
          gradoId: grado.id_grado._id,
          nombre: grado.id_grado.nombre || "Sin nombre",
          fecha: new Date().toLocaleString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          estado: grado.grado_completo ? "Activo" : "Inactivo",
          gradoCompleto: grado.grado_completo,
          materias: grado.id_materia.map((materia) => ({
            nombre: materia.nombre,
            temas: materia.temas.join(", ") || "Sin temas asignados",
          })),
        }));

        console.log("info de grados procesados", gradosProcesados);

        setGrados(gradosProcesados);
        setStats({
          total: gradosProcesados.length,
          activos: gradosProcesados.filter((g) => g.estado === "Activo").length,
          ultimoAgregado: gradosProcesados.length > 0 ? "Hoy" : "N/A",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.message || "Error al cargar los grados");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectGrado = (gradoId) => {
    setSelectedGradoId(gradoId);
    toast.success("Grado seleccionado, materias actualizadas");
  };

  if (loading) {
    return (
      <div className="grados-page">
        <div className="loading-wrapper">
          <div className="spinner-loader"></div>
          <p className="loading-text">Cargando información...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grados-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon-box">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
              <path d="M12 3L1 9L12 15L21 10.09V17H23V9L12 3Z" />
            </svg>
          </div>
          <div className="header-text-content">
            <h1 className="page-title">Mis Grados Asignados</h1>
            <p className="page-subtitle">INEB Telesecundaria Aldea Las Pozas</p>
            <p className="page-location">Chiquimulilla, Santa Rosa</p>
          </div>
        </div>
        <div className="header-badge-box">
          <div className="badge-count">{stats.total}</div>
          <div className="badge-text">Grados Asignados</div>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-icon-circle stat-blue">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 6H2V20C2 21.1 2.9 22 4 22H18V20H4V6ZM20 2H8C6.9 2 6 2.9 6 4V16C6 17.1 6.9 18 8 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM19 11H9V9H19V11ZM15 15H9V13H15V15ZM19 7H9V5H19V7Z" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-title">Total Grados</p>
            <h3 className="stat-number">{stats.total}</h3>
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-icon-circle stat-green">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-title">Grados Activos</p>
            <h3 className="stat-number">{stats.activos}</h3>
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-icon-circle stat-purple">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 11H7V13H9V11ZM13 11H11V13H13V11ZM17 11H15V13H17V11ZM19 4H18V2H16V4H8V2H6V4H5C3.89 4 3.01 4.9 3.01 6L3 20C3 21.1 3.89 22 5 22H19C20.1 22 21 21.1 21 20V6C21 4.9 20.1 4 19 4ZM19 20H5V9H19V20Z" />
            </svg>
          </div>
          <div className="stat-info">
            <p className="stat-title">Última Actualización</p>
            <h3 className="stat-number">{stats.ultimoAgregado}</h3>
          </div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header-section">
          <div className="table-header-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM14 17H7V15H14V17ZM17 13H7V11H17V13ZM17 9H7V7H17V9Z" />
            </svg>
          </div>
          <div>
            <h2 className="table-main-title">Registro de Grados Asignados</h2>
            <p className="table-description">Relación de grados académicos bajo su responsabilidad docente</p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>N°</th>
                <th>NOMBRE DEL GRADO</th>
                <th>TIPO DE ASIGNACIÓN</th>
                <th>ESTADO</th>
                <th>MATERIAS</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {grados.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-message">
                    <div className="empty-content">
                      <svg className="empty-svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" />
                      </svg>
                      <p>No hay grados asignados actualmente</p>
                    </div>
                  </td>
                </tr>
              ) : (
                grados.map((grado) => (
                  <tr key={grado.id}>
                    <td className="cell-center">{grado.id}</td>
                    <td>
                      <div className="grado-cell">
                        <div className="grado-icon-small">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
                            <path d="M12 3L1 9L12 15L21 10.09V17H23V9L12 3Z" />
                          </svg>
                        </div>
                        <div>
                          <div className="grado-title">{grado.nombre}</div>
                          <div className="grado-date">{grado.fecha}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {grado.gradoCompleto ? (
                        <span className="pill pill-blue">
                          <svg className="pill-icon" viewBox="0 0 20 20" fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Grado Completo
                        </span>
                      ) : (
                        <span className="pill pill-orange">
                          <svg className="pill-icon" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                            <path
                              fillRule="evenodd"
                              d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Materias Específicas
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill status-${grado.estado.toLowerCase()}`}>
                        <span className="status-indicator"></span>
                        {grado.estado}
                      </span>
                    </td>
                    <td>
                      {grado.gradoCompleto ? (
                        <span className="all-subjects">Todas las materias</span>
                      ) : Array.isArray(grado.materias) && grado.materias.length > 0 ? (
                        <div className="subject-pills">
                          {grado.materias.map((materia, idx) => (
                            <span key={idx} className="subject-tag">
                              {materia.nombre}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="no-subjects">Sin materias asignadas</span>
                      )}
                    </td>
                    <td>
                      <button
                        className={`select-btn ${grado.gradoId === selectedGradoId ? "selected" : ""}`}
                        onClick={() => handleSelectGrado(grado.gradoId)}
                        disabled={grado.gradoId === selectedGradoId}
                      >
                        {grado.gradoId === selectedGradoId ? (
                          <>
                            <svg
                              className="inline-block w-4 h-4 mr-1"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Seleccionado
                          </>
                        ) : (
                          "Seleccionar como prioritario"
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Grados;
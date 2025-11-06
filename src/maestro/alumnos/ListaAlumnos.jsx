// src/maestro/alumnos/ListaAlumnos.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMaestroByUsuarioId, getMaestroById } from "../../services/maestroService";
import { listarEstudiantes } from "../../services/estudianteService";
import { getCurrentUser } from "../../services/authService";
import "./ListaAlumnos.css";

export default function ListaAlumnos() {
  const navigate = useNavigate();
  const [alumnosPorGrado, setAlumnosPorGrado] = useState({});
  const [gradosDelMaestro, setGradosDelMaestro] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterEstado, setFilterEstado] = useState("todos");

  useEffect(() => {
    cargarAlumnosDelMaestro();
  }, []);

  const cargarAlumnosDelMaestro = async () => {
    try {
      setLoading(true);
      setError("");

      const usuario = getCurrentUser();
      if (!usuario?._id) {
        throw new Error("No se encontró información del usuario");
      }

      const maestroBasico = await getMaestroByUsuarioId(usuario._id);
      if (!maestroBasico?._id) {
        throw new Error("No se encontró información del maestro");
      }

      const maestroCompleto = await getMaestroById(maestroBasico._id);
      
      const [estudiantesActivos, estudiantesInactivos] = await Promise.all([
        listarEstudiantes(true),
        listarEstudiantes(false)
      ]);

      const todosLosEstudiantes = [...estudiantesActivos, ...estudiantesInactivos];

      if (maestroCompleto?.grado_materias) {
        const gradosConInfo = maestroCompleto.grado_materias.map(grado => ({
          _id: grado.id_grado._id,
          nombre: grado.id_grado.nombre,
          gradoCompleto: grado.grado_completo,
          materias: grado.id_materia || []
        }));

        setGradosDelMaestro(gradosConInfo);

        const alumnosOrganizados = {};
        
        gradosConInfo.forEach(grado => {
          const gradoId = grado._id;
          
          const estudiantesDelGrado = todosLosEstudiantes.filter(estudiante => 
            estudiante.id_grado && 
            (estudiante.id_grado._id === gradoId || estudiante.id_grado === gradoId)
          );

          alumnosOrganizados[grado.nombre] = {
            gradoInfo: grado,
            estudiantes: estudiantesDelGrado,
            total: estudiantesDelGrado.length,
            activos: estudiantesDelGrado.filter(a => getEstadoAlumno(a) === 'Activo').length,
            inactivos: estudiantesDelGrado.filter(a => getEstadoAlumno(a) === 'Inactivo').length
          };
        });

        setAlumnosPorGrado(alumnosOrganizados);
      }
    } catch (err) {
      setError(err.message || "Error al cargar los alumnos");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getAlumnosFiltrados = () => {
    const resultados = {};
    
    Object.entries(alumnosPorGrado).forEach(([gradoNombre, datosGrado]) => {
      const estudiantesFiltrados = datosGrado.estudiantes.filter(alumno => {
        const coincideBusqueda = 
          `${alumno.nombre} ${alumno.apellido}`.toLowerCase().includes(search.toLowerCase()) ||
          alumno.id_usuario?.correo?.toLowerCase().includes(search.toLowerCase()) ||
          gradoNombre.toLowerCase().includes(search.toLowerCase());

        const coincideEstado = 
          filterEstado === "todos" || 
          (filterEstado === "activos" && getEstadoAlumno(alumno) === "Activo") ||
          (filterEstado === "inactivos" && getEstadoAlumno(alumno) === "Inactivo");

        return coincideBusqueda && coincideEstado;
      });

      if (estudiantesFiltrados.length > 0 || search === "") {
        resultados[gradoNombre] = {
          ...datosGrado,
          estudiantes: estudiantesFiltrados,
          totalFiltrados: estudiantesFiltrados.length
        };
      }
    });

    return resultados;
  };

  const getIniciales = (nombre, apellido) => {
    return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
  };

  const getEstadoAlumno = (alumno) => {
    const usuario = alumno.id_usuario;
    if (usuario && typeof usuario === 'object') {
      return usuario.activo ? 'Activo' : 'Inactivo';
    }
    return alumno.activo ? 'Activo' : 'Inactivo';
  };

  const alumnosFiltradosPorGrado = getAlumnosFiltrados();
  const totalGrados = Object.keys(alumnosFiltradosPorGrado).length;
  const totalAlumnos = Object.values(alumnosFiltradosPorGrado).reduce(
    (total, grado) => total + grado.totalFiltrados, 0
  );
  const alumnosActivos = Object.values(alumnosFiltradosPorGrado).reduce(
    (total, grado) => total + grado.estudiantes.filter(a => getEstadoAlumno(a) === 'Activo').length, 0
  );
  const alumnosInactivos = Object.values(alumnosFiltradosPorGrado).reduce(
    (total, grado) => total + grado.estudiantes.filter(a => getEstadoAlumno(a) === 'Inactivo').length, 0
  );

  if (loading) {
    return (
      <div className="lista-alumnos-page">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-3 text-gray-600">Cargando información de alumnos...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
  return (
    <div className="lista-alumnos-page">
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm p-8 max-w-md text-center">
          <div className="text-4xl mb-4">
            {/* Ícono de advertencia SVG */}
            <i className="fas fa-exclamation-triangle text-red-600"></i>
          </div>
          <h3 className="text-xl font-semibold text-red-600 mb-2">Error al cargar los alumnos</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={cargarAlumnosDelMaestro}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    </div>
  );
}

return (
  <div className="lista-alumnos-page">
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Corporativo */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-8 text-white mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center space-x-4 mb-4 lg:mb-0">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                {/* Ícono de usuarios SVG */}
                <i className="fas fa-users text-white text-3xl"></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold">Lista de Alumnos</h1>
                <p className="text-indigo-100">Organizados por grado académico</p>
              </div>
            </div>
          </div>
        </div>

        {/* Estadísticas Corporativas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                {/* Ícono de graduado SVG */}
                <i className="fas fa-graduation-cap text-white text-2xl"></i>
              </div>
              <div>
                <div className="text-2xl font-bold">{totalAlumnos}</div>
                <div className="text-green-100 text-sm">Total de Alumnos</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                {/* Ícono de check SVG */}
                <i className="fas fa-check-circle text-white text-2xl"></i>
              </div>
              <div>
                <div className="text-2xl font-bold">{alumnosActivos}</div>
                <div className="text-blue-100 text-sm">Alumnos Activos</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mr-4">
                {/* Ícono de pausa SVG */}
                <i className="fas fa-pause-circle text-white text-2xl"></i>
              </div>
              <div>
                <div className="text-2xl font-bold">{alumnosInactivos}</div>
                <div className="text-red-100 text-sm">Alumnos Inactivos</div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel de Control */}
<div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
    <div className="flex-1 max-w-2xl">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {/* Ícono de lupa SVG */}
          <i className="fas fa-search text-gray-400"></i>  {/* Ícono de lupa */}
        </div>
                <input
                  type="text"
                  placeholder="Buscar alumno por nombre, correo o grado..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={filterEstado} 
                onChange={(e) => setFilterEstado(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="todos">Todos los estados</option>
                <option value="activos">Solo activos</option>
                <option value="inactivos">Solo inactivos</option>
              </select>
              <div className="text-sm text-gray-600 font-medium">
                {totalAlumnos} alumnos en {totalGrados} grados
              </div>
            </div>
          </div>
        </div>

       {/* Lista de Grados con Alumnos */}
<div className="space-y-6">
  {Object.keys(alumnosFiltradosPorGrado).length === 0 ? (
    <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
      <div className="text-6xl mb-4">
        {/* Ícono SVG de birrete de graduado */}
        <i className="fas fa-graduation-cap text-gray-400 text-6xl"></i>
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {search || filterEstado !== "todos" ? "No se encontraron resultados" : "No tienes grados asignados"}
      </h3>
      <p className="text-gray-600">
        {search || filterEstado !== "todos" 
          ? "No hay alumnos que coincidan con los filtros aplicados" 
          : "Actualmente no estás asignado a ningún grado."
        }
      </p>
    </div>
  ) : (
            Object.entries(alumnosFiltradosPorGrado).map(([gradoNombre, datosGrado]) => (
              <div key={gradoNombre} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                
                {/* Header del Grado */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white border border-gray-300 rounded-xl flex items-center justify-center shadow-sm">
                        <span className="text-lg font-bold text-gray-700">
                          {gradoNombre.split(' ')[0]}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          {gradoNombre}
                        </h2>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-600">
                            {datosGrado.totalFiltrados} de {datosGrado.total} alumnos
                          </span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            datosGrado.gradoInfo.gradoCompleto 
                              ? 'bg-blue-100 text-blue-700' 
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {datosGrado.gradoInfo.gradoCompleto ? 'Grado completo' : 'Materias específicas'}
                          </span>
                          <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                            {datosGrado.activos} activos
                          </span>
                          <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700">
                            {datosGrado.inactivos} inactivos
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              {/* Lista de Alumnos del Grado */}
<div className="divide-y divide-gray-100">
  {datosGrado.estudiantes.length === 0 ? (
    <div className="px-6 py-8 text-center">
      <div className="text-gray-400 text-4xl mb-2">
        {/* Ícono SVG de personas (graduados, estudiantes, o vacío) */}
        <i className="fas fa-users text-gray-400 text-6xl"></i>  {/* Ícono de grupo de personas */}
      </div>
      <p className="text-gray-500 text-sm">
        {search || filterEstado !== "todos" 
          ? "No hay alumnos que coincidan con los filtros en este grado" 
          : "No hay estudiantes en este grado"
        }
      </p>
    </div>
  ) : ( 
                    datosGrado.estudiantes.map((alumno) => {
                      const estado = getEstadoAlumno(alumno);
                      const isActivo = estado === 'Activo';
                      
                      return (
                        <div
                          key={alumno._id}
                          className={`px-6 py-4 hover:bg-gray-50 transition-colors ${isActivo ? 'cursor-pointer' : 'alumno-inactivo'} group`}
                          onClick={() => {
                            if (isActivo) {
                              navigate(`/maestro/alumnos/${alumno._id}`);
                            }
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 flex-1 min-w-0">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-semibold text-sm ${
                                isActivo 
                                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600' 
                                  : 'bg-gradient-to-br from-gray-400 to-gray-600'
                              }`}>
                                {getIniciales(alumno.nombre, alumno.apellido)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className={`font-semibold text-gray-900 ${isActivo ? 'group-hover:text-indigo-600' : ''} transition-colors`}>
                                    {alumno.nombre} {alumno.apellido}
                                  </h3>
                                  {!isActivo && (
  <span className="badge-solo-lectura">
    {/* Ícono de ojo de FontAwesome (SVG) */}
    <i className="fas fa-eye text-gray-500"></i>
    <span>Solo lectura</span>
  </span>
                                  )}
                                </div>
                                <div className="flex items-center space-x-3 mt-1 flex-wrap">
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    isActivo 
                                      ? 'text-green-600 bg-green-50' 
                                      : 'text-red-600 bg-red-50'
                                  }`}>
                                    {estado}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {alumno.id_usuario?.correo || 'Sin correo'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isActivo) {
                                  navigate(`/maestro/alumnos/${alumno._id}`);
                                }
                              }}
                              className={`alumno-btn px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors text-sm font-medium shadow-sm ${
                                !isActivo ? 'cursor-not-allowed opacity-50' : ''
                              }`}
                              disabled={!isActivo}
                              title={!isActivo ? 'No se puede editar un alumno inactivo' : 'Ver detalle del alumno'}
                            >
                              {isActivo ? 'Ver detalle' : 'Solo lectura'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </div>
);
}
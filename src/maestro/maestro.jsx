import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

// Heroicons
import {
  AcademicCapIcon,
  BookOpenIcon,
  ChevronRightIcon,
  PlusCircleIcon,
  UserGroupIcon,
  UserIcon,
  ClipboardDocumentListIcon,
  HomeIcon,
} from "@heroicons/react/24/outline";

// Servicios
import {
  getMaestroByUsuarioId,
  getMaestroById,
  getMateriasDeGrado,
} from "../services/maestroService";

// Importar el contexto desde el archivo separado
import { GradoContext } from "../context/GradoContext";

export default function Maestro() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Submenús sin persistencia
  const [openGrados, setOpenGrados] = useState(false);
  const [openMaterias, setOpenMaterias] = useState(false);
  const [openQuiz, setOpenQuiz] = useState(false);
  const [openAlumnos, setOpenAlumnos] = useState(false);

  // Estados para grados y materias
  const [gradosDisponibles, setGradosDisponibles] = useState([]);
  const [selectedGradoId, setSelectedGradoId] = useState(null);
  const [materias, setMaterias] = useState([]);

  // Redirigir a dashboard si la ruta es /maestro
  useEffect(() => {
    if (pathname === "/maestro") {
      navigate("/maestro/dashboard", { replace: true });
    }
  }, [pathname, navigate]);

  // 🔹 Cargar grados y materias del maestro
  useEffect(() => {
    console.log("Fetching grados y materias started...");
    const fetchMaestroData = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("Token:", token);
        if (!token) {
          console.log("No token found");
          return;
        }

        let payload;
        try {
          payload = JSON.parse(atob(token.split(".")[1]));
        } catch (e) {
          console.error("Error parsing token:", e);
          return;
        }
        const userId = payload?.sub;
        console.log("ID usuario:", userId);
        if (!userId) {
          console.log("No userId found");
          return;
        }

        const maestroData = await getMaestroByUsuarioId(userId);
        console.log("Maestro data:", maestroData);
        const maestroId = maestroData?._id;
        console.log("Info maestro id:", maestroId);
        if (!maestroId) {
          console.log("No maestroId found");
          return;
        }

        const maestroInfo = await getMaestroById(maestroId);
        console.log("Info completa maestro:", maestroInfo);

        // Extraer grados disponibles
        const grados = maestroInfo?.grado_materias?.map((g) => ({
          id: g.id_grado._id,
          nombre: g.id_grado.nombre,
        })) || [];
        setGradosDisponibles(grados);
        console.log("Grados disponibles:", grados);

        // Seleccionar gradoId: Prioridad al seleccionado, sino el primero
        let gradoId = selectedGradoId;
        if (!gradoId || !grados.some((g) => g.id === gradoId)) {
          gradoId = grados.length > 0 ? grados[0].id : null;
          setSelectedGradoId(gradoId);
        }
        console.log("Grado ID seleccionado:", gradoId);

        if (!gradoId) {
          console.log("No gradoId found");
          setMaterias([]);
          return;
        }

        // Obtener materias del grado seleccionado
        const materiasData = await getMateriasDeGrado(maestroId, gradoId);
        console.log("Materias data:", materiasData);
        setMaterias(materiasData?.materias || []);
      } catch (err) {
        console.error("Error al obtener los datos del maestro:", err);
        setMaterias([]);
        setGradosDisponibles([]);
      }
    };

    fetchMaestroData();
  }, [selectedGradoId]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/login", { replace: true });
  };

  const linkBase = (isActive) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-white/10 ${
      isActive ? "bg-white/10 text-white" : "text-slate-300"
    }`;
  const parentBtn = (active) =>
    `w-full flex items-center gap-3 px-3 py-2 rounded-lg transition hover:bg-white/10 ${
      active ? "bg-white/10 text-white" : "text-slate-300"
    }`;

  const gradosActive = pathname.startsWith("/maestro/grados/");
  const materiasActive = pathname.startsWith("/maestro/materias/");
  const quizActive = pathname.startsWith("/maestro/quiz/");
  const alumnosActive = pathname.startsWith("/maestro/alumnos/");

  return (
    <GradoContext.Provider value={{ selectedGradoId, setSelectedGradoId, gradosDisponibles }}>
      <div className="min-h-screen bg-slate-900">
        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 w-72 z-40 bg-slate-900/95 text-slate-200 p-4 border-r border-white/10 flex flex-col">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="w-9 h-9 rounded-full bg-indigo-600 grid place-items-center text-white">
              <AcademicCapIcon className="h-5 w-5" />
            </div>
            <span className="font-extrabold tracking-wide">MAESTRO</span>
          </div>

          {/* Menú */}
          <nav className="mt-4 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {/* DASHBOARD */}
              <li>
                <NavLink to="dashboard" className={({ isActive }) => parentBtn(isActive)}>
                  <HomeIcon className="h-5 w-5" />
                  <span className="text-sm">Dashboard</span>
                </NavLink>
              </li>

              {/* GRADOS */}
              <li>
                <button
                  type="button"
                  onClick={() => setOpenGrados((v) => !v)}
                  className={parentBtn(gradosActive || openGrados)}
                >
                  <AcademicCapIcon className="h-5 w-5" />
                  <span className="text-sm">Grado</span>
                  <ChevronRightIcon
                    className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                      openGrados || gradosActive ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {(openGrados || gradosActive) && (
                  <ul className="pl-6 mt-1 space-y-1">
                    <li>
                      <NavLink to="grados/lista" className={({ isActive }) => linkBase(isActive)}>
                        <ClipboardDocumentListIcon className="h-5 w-5" />
                        <span>Lista de Grados</span>
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>

              {/* MATERIAS */}
              <li>
                <button
                  type="button"
                  onClick={() => setOpenMaterias((v) => !v)}
                  className={parentBtn(materiasActive || openMaterias)}
                >
                  <BookOpenIcon className="h-5 w-5" />
                  <span className="text-sm">Materia</span>
                  <ChevronRightIcon
                    className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                      openMaterias || materiasActive ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {(openMaterias || materiasActive) && (
                  <ul className="pl-6 mt-1 space-y-1">
                    {materias.length > 0 ? (
                      materias.map((m) => (
                        <li key={m._id}>
                          <NavLink
                            to={`materias/lista`} // Navega a la ruta de la materia
                            className={({ isActive }) => linkBase(isActive)}
                          >
                            <ClipboardDocumentListIcon className="h-5 w-5" />
                            <span>{m.nombre}</span>
                          </NavLink>
                        </li>
                      ))
                    ) : (
                      <li className="text-xs text-slate-400 pl-2">Sin materias asignadas</li>
                    )}
                  </ul>
                )}
              </li>

              {/* QUIZ */}
              <li>
                <button
                  type="button"
                  onClick={() => setOpenQuiz((v) => !v)}
                  className={parentBtn(quizActive || openQuiz)}
                >
                  <PlusCircleIcon className="h-5 w-5" />
                  <span className="text-sm">Quiz</span>
                  <ChevronRightIcon
                    className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                      openQuiz || quizActive ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {(openQuiz || quizActive) && (
                  <ul className="pl-6 mt-1 space-y-1">
                    <li>
                      <NavLink to="quiz/crear" className={({ isActive }) => linkBase(isActive)}>
                        <PlusCircleIcon className="h-5 w-5" />
                        <span>Crear Quiz</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="quiz" className={({ isActive }) => linkBase(isActive)}>
                        <ClipboardDocumentListIcon className="h-5 w-5" />
                        <span>Mis Quiz</span>
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>

              {/* ALUMNOS */}
              <li>
                <button
                  type="button"
                  onClick={() => setOpenAlumnos((v) => !v)}
                  className={parentBtn(alumnosActive || openAlumnos)}
                >
                  <UserGroupIcon className="h-5 w-5" />
                  <span className="text-sm">Alumnos</span>
                  <ChevronRightIcon
                    className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                      openAlumnos || alumnosActive ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {(openAlumnos || alumnosActive) && (
                  <ul className="pl-6 mt-1 space-y-1">
                    <li>
                      <NavLink to="alumnos/ver" className={({ isActive }) => linkBase(isActive)}>
                        <UserIcon className="h-5 w-5" />
                        <span>Ver Alumnos</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="alumnos/ranking" className={({ isActive }) => linkBase(isActive)}>
                        <ClipboardDocumentListIcon className="h-5 w-5" />
                        <span>Ranking</span>
                      </NavLink>
                    </li>
                  </ul>
                )}
              </li>

              {/* MI PERFIL */}
              <li className="mt-2">
                <NavLink to="perfil" className={({ isActive }) => parentBtn(isActive)}>
                  <UserIcon className="h-5 w-5" />
                  <span className="text-sm">Mi Perfil</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          {/* Cerrar sesión */}
          <button
            onClick={logout}
            className="w-full px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition shadow mt-4"
          >
            Cerrar sesión
          </button>
        </aside>

        {/* Contenido */}
        <div className="ml-72 min-h-screen p-3">
          <div className="bg-slate-800/20 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
            <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
              <button className="px-3 py-2 rounded-md hover:bg-slate-100" aria-label="menu">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-700">
                  <path
                    fill="currentColor"
                    d="M4 6h16M4 12h16M4 18h16"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">ES</span>
                <div className="w-8 h-8 rounded-full bg-slate-200" />
              </div>
            </header>
            <main className="p-6 min-h-[calc(100vh-3.5rem)] bg-white">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </GradoContext.Provider>
  );
}
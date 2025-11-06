// src/director/director.jsx
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

// Heroicons (Tailwind Icons)
import {
  AcademicCapIcon,
  BookOpenIcon,
  ChevronRightIcon,
  FolderPlusIcon,
  HomeIcon,
  PlusCircleIcon,
  UserCircleIcon,
  UserGroupIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";

export default function Director() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Submenús con persistencia
  const [openMaterias, setOpenMaterias] = useState(
    () => localStorage.getItem("o_materias") === "1"
  );
  const [openUsuarios, setOpenUsuarios] = useState(
    () => localStorage.getItem("o_usuarios") === "1"
  );

  useEffect(() => {
    localStorage.setItem("o_materias", openMaterias ? "1" : "0");
  }, [openMaterias]);

  useEffect(() => {
    localStorage.setItem("o_usuarios", openUsuarios ? "1" : "0");
  }, [openUsuarios]);

  // Auto-abrir según URL
  useEffect(() => {
    if (pathname.startsWith("/director/asignaciones/")) setOpenMaterias(true);
    if (pathname.startsWith("/director/usuarios/")) setOpenUsuarios(true);
  }, [pathname]);

  // Forzar cerrados si no hay token al montar
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setOpenMaterias(false);
      setOpenUsuarios(false);
    }
  }, []);

  // Sincronizar logout entre pestañas
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "app:logout") {
        setOpenMaterias(false);
        setOpenUsuarios(false);
        navigate("/login", { replace: true });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [navigate]);

  const logout = () => {
    // Credenciales
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    // Estados de submenús (cerrar todo)
    localStorage.removeItem("o_materias");
    localStorage.removeItem("o_usuarios");

    // Notificar a otras pestañas
    localStorage.setItem("app:logout", String(Date.now()));

    // Cerrar estados locales y navegar
    setOpenMaterias(false);
    setOpenUsuarios(false);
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

  const materiasActive = pathname.startsWith("/director/asignaciones/");
  const usuariosActive = pathname.startsWith("/director/usuarios/");

  return (
    <div className="min-h-screen bg-slate-900">
      {/* ===== Sidebar ===== */}
      <aside className="fixed inset-y-0 left-0 w-72 z-40 bg-slate-900/95 text-slate-200 p-4 border-r border-white/10 flex flex-col">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="w-9 h-9 rounded-full bg-indigo-600 grid place-items-center text-white">
            <AcademicCapIcon className="h-5 w-5" />
          </div>
          <span className="font-extrabold tracking-wide">SABELOTODO</span>
        </div>

        {/* Menú */}
        <nav className="mt-4 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {/* DASHBOARD (sin chevron) */}
            <li>
              <NavLink
                to="dashboard"
                end
                className={({ isActive }) => linkBase(isActive)}
              >
                <HomeIcon className="h-5 w-5" />
                <span className="text-sm">Dashboard</span>
                {/* Chevron eliminado */}
              </NavLink>
            </li>

            {/* ASIGNACIONES */}
            <li>
              <button
                type="button"
                onClick={() => setOpenMaterias((v) => !v)}
                className={parentBtn(materiasActive || openMaterias)}
              >
                <BookOpenIcon className="h-5 w-5" />
                <span className="text-sm">Asignaciones</span>
                <ChevronRightIcon
                  className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                    openMaterias || materiasActive ? "rotate-90" : ""
                  }`}
                />
              </button>
            </li>
            {(openMaterias || materiasActive) && (
              <>
                <li>
                  <NavLink
                    to="asignaciones/crearmaterias"
                    className={({ isActive }) =>
                      linkBase(isActive) + " pl-10 text-[13px]"
                    }
                  >
                    <PlusCircleIcon className="h-5 w-5" />
                    <span>Agregar Materia</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="asignaciones/creargrado"
                    className={({ isActive }) =>
                      linkBase(isActive) + " pl-10 text-[13px]"
                    }
                  >
                    <FolderPlusIcon className="h-5 w-5" />
                    <span>Agregar Grado</span>
                  </NavLink>
                </li>
              </>
            )}

            {/* USUARIOS */}
            <li>
              <button
                type="button"
                onClick={() => setOpenUsuarios((v) => !v)}
                className={parentBtn(usuariosActive || openUsuarios)}
              >
                <UserGroupIcon className="h-5 w-5" />
                <span className="text-sm">Usuarios</span>
                <ChevronRightIcon
                  className={`ml-auto h-4 w-4 opacity-40 transition-transform ${
                    openUsuarios || usuariosActive ? "rotate-90" : ""
                  }`}
                />
              </button>
            </li>
            {(openUsuarios || usuariosActive) && (
              <>
                <li>
                  <NavLink
                    to="usuarios/crear"
                    className={({ isActive }) =>
                      linkBase(isActive) + " pl-10 text-[13px]"
                    }
                  >
                    <UserPlusIcon className="h-5 w-5" />
                    <span>Crear Usuario</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="usuarios/veralumnos"
                    className={({ isActive }) =>
                      linkBase(isActive) + " pl-10 text-[13px]"
                    }
                  >
                    <AcademicCapIcon className="h-5 w-5" />
                    <span>Ver Alumnos</span>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="usuarios/vermaestros"
                    className={({ isActive }) =>
                      linkBase(isActive) + " pl-10 text-[13px]"
                    }
                  >
                    <UserGroupIcon className="h-5 w-5" />
                    <span>Ver Maestros</span>
                  </NavLink>
                </li>
              </>
            )}

            {/* PERFIL (sin chevron) */}
            <li>
              <NavLink
                to="perfil"
                end
                className={({ isActive }) => linkBase(isActive)}
              >
                <UserCircleIcon className="h-5 w-5" />
                <span className="text-sm">Mi Perfil</span>
                {/* Chevron eliminado */}
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Cerrar sesión */}
        <button
          onClick={logout}
          className="w-full px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition shadow"
        >
          Cerrar sesión
        </button>
      </aside>

      {/* ===== Contenido ===== */}
      <div className="ml-72 min-h-screen p-3">
        {/* Quitamos el header y dejamos solo el main */}
        <div className="bg-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
          <main className="p-6 min-h-[calc(100vh-1.5rem)]">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

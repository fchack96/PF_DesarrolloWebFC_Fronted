import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpenIcon,
  HomeIcon,
  UserCircleIcon,
  ChartBarIcon,
  ShoppingBagIcon,
  ChevronRightIcon,
  RocketLaunchIcon,
  PaintBrushIcon
} from "@heroicons/react/24/outline";

import { getMateriasByUsuarioId } from "../services/materiasService";
import { getUserDetalle, actualizarColores } from "../services/estudianteService";

export default function Alumno() {
  const navigate = useNavigate();
  const [openMaterias, setOpenMaterias] = useState(false);
  const [materias, setMaterias] = useState([]);
  const [loadingMaterias, setLoadingMaterias] = useState(true);

  const [estudiante, setEstudiante] = useState(null);
  const [colores, setColores] = useState({ colorPrimario: "#4ade80", colorSecundario: "#60a5fa" });
  const [guardandoColores, setGuardandoColores] = useState(false);
  const [error, setError] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  

  const logout = () => {
    // ❌ Antes borraba todo el localStorage, ahora solo lo esencial
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    // Dejamos los colores guardados para recordarlos incluso si vuelve a loguearse el mismo alumno
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const fetchMateriasYEstudiante = async () => {
      setLoadingMaterias(true);
      try {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return setLoadingMaterias(false);

        const user = JSON.parse(storedUser);

        const materiasDelEstudiante = await getMateriasByUsuarioId(user._id);
        setMaterias(materiasDelEstudiante);

        const dataEstudiante = await getUserDetalle(user._id);
        setEstudiante(dataEstudiante);

        // 1️⃣ Intentar cargar primero desde base de datos
        if (dataEstudiante?.colorPrimario && dataEstudiante?.colorSecundario) {
          setColores({
            colorPrimario: dataEstudiante.colorPrimario,
            colorSecundario: dataEstudiante.colorSecundario,
          });
          localStorage.setItem("colores", JSON.stringify({
            colorPrimario: dataEstudiante.colorPrimario,
            colorSecundario: dataEstudiante.colorSecundario,
          }));
        } else {
          // 2️⃣ Si no tiene colores guardados en BD, intentar desde localStorage
          const coloresGuardados = localStorage.getItem("colores");
          if (coloresGuardados) {
            setColores(JSON.parse(coloresGuardados));
          }
        }
      } catch (err) {
        console.error("Error cargando materias o estudiante:", err);
        setMaterias([]);
        setError("No se pudo cargar la información del estudiante");
      } finally {
        setLoadingMaterias(false);
      }
    };
    fetchMateriasYEstudiante();
  }, []);

  const handleColorClick = (primario, secundario) => {
    setColores({ colorPrimario: primario, colorSecundario: secundario });
  };

  const handleGuardarColores = async () => {
    if (!estudiante?._id) return;
    setGuardandoColores(true);
    setError("");
    try {
      const updated = await actualizarColores(estudiante._id, colores);
      setEstudiante(updated);

      // ✅ Guardamos colores también en localStorage
      localStorage.setItem("colores", JSON.stringify({
        colorPrimario: colores.colorPrimario,
        colorSecundario: colores.colorSecundario,
      }));

      alert("🎨 Colores actualizados correctamente");
    } catch (err) {
      console.error(err);
      setError("No se pudieron actualizar los colores");
    } finally {
      setGuardandoColores(false);
    }
  };

  const linkBase = (isActive) =>
    `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 transform hover:scale-105 ${
      isActive ? "text-white" : "text-slate-100 hover:bg-slate-700/70"
    }`;

  const activeStyle = { fontWeight: "bold" };

  const colorPaleta = [
    { primario: "#9141f2ff", secundario: "#60a5fa" },
    { primario: "#f472b6", secundario: "#883890ff"  },
    { primario: "#f472b6", secundario: "#facc15" },
    { primario: "#34d399", secundario: "#3b82f6" },
    { primario: "#e43232ff", secundario: "#fbbf24" },
    { primario: "#e43232ff", secundario: "#491714ff" },
    { primario: "#156669ff", secundario: "#21bda8ff" },
    { primario: "#ca2323ff", secundario: "#2213aaff" },
    { primario: "#1fa984ff", secundario: "#4efff9ff" },
    { primario: "#fed328ff", secundario: "#e3791dff" },
    { primario: "#9298e6ff", secundario: "#4030ceff" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-white flex">
      {/* ===== Sidebar ===== */}
      <aside
        className="fixed inset-y-0 left-0 w-72 z-40 p-5 flex flex-col shadow-xl rounded-r-3xl transition-all duration-700"
        style={{
          background: `linear-gradient(135deg, ${colores.colorPrimario}, ${colores.colorSecundario})`,
          transition: "background 0.8s ease-in-out",
        }}
      >
        <div className="flex items-center gap-3 px-2 py-3 mb-6">
          <div className="w-10 h-10 rounded-full grid place-items-center text-white text-xl animate-bounce">
            🎓
          </div>
          <span className="font-extrabold text-white text-xl">SABELOTODO</span>
        </div>

        {/* Menú */}
        <nav className="flex-1">
          <ul className="space-y-2">
            <li>
              <NavLink
                end
                to="dashboard"
                className={({ isActive }) => linkBase(isActive)}
                style={({ isActive }) => (isActive ? activeStyle : {})}
              >
                <HomeIcon className="h-6 w-6" />
                <span className="text-sm font-medium">Inicio</span>
              </NavLink>
            </li>

            <li>
              <button
                onClick={() => setOpenMaterias((v) => !v)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 ${
                  openMaterias ? "text-white" : "text-slate-100 hover:bg-slate-700/50"
                }`}
                style={openMaterias ? activeStyle : {}}
              >
                <BookOpenIcon className="h-6 w-6" />
                <span className="text-sm font-medium">Mis materias</span>
                <ChevronRightIcon
                  className={`ml-auto h-5 w-5 opacity-50 transition-transform duration-300 ${
                    openMaterias ? "rotate-90" : ""
                  }`}
                />
              </button>

              {openMaterias && (
                <div className="pl-12 mt-2 space-y-1">
                  {loadingMaterias ? (
                    <p className="text-white italic animate-pulse">Cargando...</p>
                  ) : materias.length > 0 ? (
                    materias.map((materia) => (
                      <NavLink
                        key={materia._id}
                        to={`/alumno/materias/${materia._id}/quizes`}
                        className={({ isActive }) => linkBase(isActive) + " text-[13px]"}
                        style={({ isActive }) => (isActive ? activeStyle : {})}
                      >
                        <RocketLaunchIcon className="h-5 w-5" />
                        {materia.nombre}
                      </NavLink>
                    ))
                  ) : (
                    <p className="text-white">Sin materias</p>
                  )}
                </div>
              )}
            </li>

            <li>
              <NavLink
                to="/alumno/rankings"
                className={({ isActive }) => linkBase(isActive)}
                style={({ isActive }) => (isActive ? activeStyle : {})}
              >
                <ChartBarIcon className="h-6 w-6" />
                <span className="text-sm font-medium">Rankings</span>
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/alumno/tienda"
                className={({ isActive }) => linkBase(isActive)}
                style={({ isActive }) => (isActive ? activeStyle : {})}
              >
                <ShoppingBagIcon className="h-6 w-6" />
                <span className="text-sm font-medium">Tienda</span>
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/alumno/perfil"
                className={({ isActive }) => linkBase(isActive)}
                style={({ isActive }) => (isActive ? activeStyle : {})}
              >
                <UserCircleIcon className="h-6 w-6" />
                <span className="text-sm font-medium">Mi perfil</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* 🎨 Personalizar colores */}
        <div className="mt-6">
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="w-full px-4 py-2 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold hover:scale-105 transition-all"
          >
            <PaintBrushIcon className="h-5 w-5" />
            Colores
          </button>

          {showPicker && (
            <div className="mt-3 p-4 bg-slate-800 rounded-2xl text-center animate-fadeIn">
              <p className="text-slate-200 mb-2 text-sm">¡Elige tu combinación favorita! 🎨</p>
              <div className="grid grid-cols-3 gap-2">
                {colorPaleta.map((c) => (
                  <button
                    key={c.primario}
                    className="h-10 w-full rounded-lg shadow-md hover:scale-105 transition-transform"
                    style={{ background: `linear-gradient(to right, ${c.primario}, ${c.secundario})` }}
                    onClick={() => handleColorClick(c.primario, c.secundario)}
                  />
                ))}
              </div>
              <button
                className="mt-3 px-4 py-1 bg-white text-black rounded hover:bg-gray-100"
                onClick={handleGuardarColores}
                disabled={guardandoColores}
              >
                {guardandoColores ? "Guardando..." : "Guardar"}
              </button>
            </div>
          )}
        </div>

        {/* 🔴 Cerrar sesión */}
        <button
          onClick={logout}
          className="mt-4 w-full px-4 py-2 rounded-full bg-red-500 hover:bg-red-600 text-white font-bold transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          Salir
        </button>
      </aside>

      {/* ===== Contenido ===== */}
      <div className="ml-72 flex-1 min-h-screen p-5">
        <div className="bg-white/90 rounded-3xl shadow-2xl border border-white/20 overflow-hidden animate-fadeIn">
          <header className="h-16 border-b border-white/20 px-5 flex items-center justify-between"
          style={{
          background: `linear-gradient(135deg, ${colores.colorPrimario}, ${colores.colorSecundario})`,
          transition: "background 0.8s ease-in-out",
        }}>
            <h1 className="text-slate-900 font-bold text-lg">
              ¡Bienvenido, {estudiante?.nombre || "estudiante"}!
            </h1>
          </header>

          <main className="p-6 min-h-[calc(100vh-4rem)]">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

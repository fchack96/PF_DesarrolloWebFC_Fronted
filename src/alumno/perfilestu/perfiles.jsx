import { useEffect, useState } from "react";
import { getUsuarioById } from "../../services/usuariosService";
import { getEstudianteDetalle, getProgresoByEstudiante } from "../../services/logros";
import { cambiarContrasena } from "../../services/cambiocontrasena";
import { FaCoins } from "react-icons/fa";

export default function Perfilestu() {
  const [user, setUser] = useState(null);
  const [estudiante, setEstudiante] = useState(null);
  const [progreso, setProgreso] = useState([]);
  const [mostrarCambio, setMostrarCambio] = useState(false);
  const [mostrarProgresos, setMostrarProgresos] = useState(false);

  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  const [verActual, setVerActual] = useState(false);
  const [verNueva, setVerNueva] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState("https://via.placeholder.com/150");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload?.sub;
      if (!userId) return;

      const fetchUserData = async () => {
        try {
          const userData = await getUsuarioById(userId, token);
          setUser(userData);

          if (userData.avatarEnUso?.imagen) {
            const imagenPath = userData.avatarEnUso.imagen;
            const tokenRes = await fetch(
              `http://localhost:3001/api/images/tokenize?url=${encodeURIComponent(imagenPath)}`
            );
            const tokenData = await tokenRes.json();
            setAvatarUrl(`http://localhost:3001/api/images/resolve?token=${tokenData.token}`);
          }

          // Obtener detalle del estudiante
          if (userData.id_rol.nombre === "Estudiante" || userData.id_rol.nombre === "alumno") {
            const estudianteData = await getEstudianteDetalle(userId, token);
            setEstudiante(estudianteData);

            if (estudianteData?._id) {
              const progresoData = await getProgresoByEstudiante(estudianteData._id, token);
              setProgreso(Array.isArray(progresoData) ? progresoData : []);

              // Actualizamos user.monedas con las monedas del progreso
              if (Array.isArray(progresoData) && progresoData.length > 0) {
                setUser((prev) => ({ ...prev, monedas: progresoData[0].monedas }));
              }
            }
          }
        } catch (error) {
          console.error("Error al obtener datos del usuario:", error);
        }
      };

      fetchUserData();
    } catch (error) {
      console.error("Error al decodificar token:", error);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (nueva !== confirmar) {
      setMensaje({
        tipo: "error",
        texto: "La nueva contraseña y la confirmación no coinciden.",
      });
      return;
    }

    if (!user?._id) return;

    setCargando(true);
    setMensaje(null);

    try {
      await cambiarContrasena(actual, nueva);

      setMensaje({
        tipo: "ok",
        texto: "Contraseña cambiada exitosamente. Debes iniciar sesión de nuevo.",
      });

      setActual("");
      setNueva("");
      setConfirmar("");
    } catch (error) {
      const errorMsg =
        error.message ||
        "Error al cambiar la contraseña. Verifica la contraseña actual.";
      setMensaje({ tipo: "error", texto: errorMsg });
    } finally {
      setCargando(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Cargando perfil...</p>
      </div>
    );
  }

  const rolNombre = user.id_rol?.nombre || "Desconocido";

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">
          Mi Perfil
        </h1>

        {/* Información Usuario */}
        <div className="bg-white p-6 rounded-2xl shadow-xl mb-8 border border-gray-100">
          <div className="flex items-center space-x-6">
            <div className="flex-shrink-0">
              <img
                className="h-24 w-24 rounded-full object-cover border-4 border-blue-500"
                src={avatarUrl}
                alt="Avatar del usuario"
              />
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800 mb-1">
                {user.correo}
              </h2>
              <p className="text-sm font-medium text-blue-600 bg-blue-100 py-1 px-3 rounded-full inline-block">
                Rol: {rolNombre}
              </p>
            </div>

            {(rolNombre === "Estudiante" || rolNombre === "alumno") && (
              <div className="flex items-center text-xl font-bold text-yellow-600 bg-yellow-50 p-3 rounded-xl shadow-inner">
                <FaCoins className="mr-2 text-2xl" />
                <span>{user.monedas}</span>
              </div>
            )}
          </div>
        </div>

        {/* Menú Opciones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => {
              setMostrarCambio(!mostrarCambio);
              setMostrarProgresos(false);
            }}
            className={`py-3 px-6 rounded-xl font-semibold transition-all shadow-lg ${
              mostrarCambio
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            {mostrarCambio
              ? "Ocultar Cambio de Contraseña"
              : "Cambiar Contraseña"}
          </button>

          {(rolNombre === "Estudiante" || rolNombre === "alumno") && (
            <button
              onClick={() => {
                setMostrarProgresos(!mostrarProgresos);
                setMostrarCambio(false);
              }}
              className={`py-3 px-6 rounded-xl font-semibold transition-all shadow-lg ${
                mostrarProgresos
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              {mostrarProgresos ? "Ocultar Progresos" : "Ver Progresos"}
            </button>
          )}
        </div>

        {/* Cambio de contraseña */}
        {mostrarCambio && (
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-2xl shadow-xl mb-8 space-y-4 border border-gray-100"
          >
            <h3 className="text-xl font-bold text-gray-700 pb-2 border-b">
              Formulario de Cambio de Contraseña
            </h3>

            {["Actual", "Nueva", "Confirmar"].map((tipo) => {
              const valor =
                tipo === "Actual"
                  ? actual
                  : tipo === "Nueva"
                  ? nueva
                  : confirmar;
              const setValor =
                tipo === "Actual"
                  ? setActual
                  : tipo === "Nueva"
                  ? setNueva
                  : setConfirmar;
              const ver =
                tipo === "Actual"
                  ? verActual
                  : tipo === "Nueva"
                  ? verNueva
                  : verConfirmar;
              const setVer =
                tipo === "Actual"
                  ? setVerActual
                  : tipo === "Nueva"
                  ? setVerNueva
                  : setVerConfirmar;

              return (
                <div className="relative" key={tipo}>
                  <label className="block text-black font-medium mb-1">
                    Contraseña {tipo.toLowerCase()}
                  </label>
                  <input
                    type={ver ? "text" : "password"}
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setVer(!ver)}
                    className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                  >
                    {ver ? "🙈" : "👁️"}
                  </button>
                </div>
              );
            })}

            {mensaje && (
              <div
                className={`p-3 rounded-lg text-center font-medium ${
                  mensaje.tipo === "ok"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {mensaje.texto}
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors disabled:bg-gray-400"
            >
              {cargando ? "Cambiando..." : "Guardar Nueva Contraseña"}
            </button>
          </form>
        )}

        {/* Progresos */}
        {(rolNombre === "Estudiante" || rolNombre === "alumno") &&
          mostrarProgresos && (
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100">
              <h3 className="text-xl font-bold text-gray-700 pb-2 border-b mb-4">
                Mis Progresos
              </h3>
              {progreso.length === 0 ? (
                <p className="text-gray-500">
                  Aún no tienes progresos registrados.
                </p>
              ) : (
                <ul className="space-y-4">
                  {progreso.map((item, index) => {
                    const progresoNivel = Math.min((item.nivel / 10) * 100, 100);
                    return (
                      <li
                        key={index}
                        className="p-4 bg-gray-50 rounded-lg shadow-sm"
                      >
                        <div className="flex justify-between mb-2">
                          <span className="font-medium text-gray-700">
                            {item.materia}
                          </span>
                          <span className="font-semibold text-gray-800">
                            Nivel {item.nivel}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-1">
                          Grado: {item.grado}
                        </p>
                        <p className="text-gray-600 mb-2">
                          Puntos: {item.puntos}
                        </p>
                        <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
                          <div
                            className="h-4 rounded-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-500"
                            style={{ width: `${progresoNivel}%` }}
                          ></div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
      </div>
    </div>
  );
}

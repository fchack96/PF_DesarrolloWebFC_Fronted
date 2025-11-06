// src/maestro/perfil/Perfil.jsx
import { useEffect, useState } from "react";
import { cambiarContrasena } from "../../services/cambiocontrasena";
import { getUsuarioById } from "../../services/usuariosService";
import "./Perfil.css";

export default function Perfil() {
  const [user, setUser] = useState(null);
  const [mostrarCambio, setMostrarCambio] = useState(false);

  // Campos para cambio de contraseña
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  // 👁️ Control de visibilidad de contraseñas
  const [verActual, setVerActual] = useState(false);
  const [verNueva, setVerNueva] = useState(false);
  const [verConfirmar, setVerConfirmar] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userId = payload?.sub;
      if (!userId) return;

      getUsuarioById(userId)
        .then((data) => setUser(data))
        .catch((err) => console.error("Error al cargar usuario:", err));
    } catch (err) {
      console.error("Error al decodificar token:", err);
    }
  }, []);

  const handleSubmitCambio = async (e) => {
    e.preventDefault();
    setMensaje(null);

    if (nueva !== confirmar) {
      setMensaje({ tipo: "error", texto: "Las contraseñas nuevas no coinciden." });
      return;
    }

    try {
      setCargando(true);
      const res = await cambiarContrasena(actual, nueva);
      setMensaje({ tipo: "ok", texto: res.message || "Contraseña cambiada exitosamente." });
      setActual("");
      setNueva("");
      setConfirmar("");
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setCargando(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen text-slate-500 text-lg">
        Cargando información personal...
      </div>
    );
  }

  const rolNombre = user.id_rol?.nombre || "desconocido";
  const rolDescripcion = user.id_rol?.descripcion || "";

  return (
    <div className="max-w-2xl mx-auto bg-gradient-to-br from-blue-50 to-white rounded-3xl shadow-xl p-8 mt-10 border border-blue-100">
      <div className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-full bg-blue-200 grid place-items-center text-5xl">
          👤
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-black">{user.correo.split("@")[0]}</h1>
          <div className="text-lg font-medium text-black mt-3">{user.correo}</div>
          <span className="inline-block mt-3 text-lg px-3 py-1 rounded-full bg-blue-100 text-black font-medium">
            Rol: {rolNombre}
          </span>
          {rolDescripcion && <p className="mt-2 text-black text-lg">{rolDescripcion}</p>}
        </div>
      </div>

      <hr className="my-8 border-slate-200" />

      <div className="flex justify-center">
        <button
          onClick={() => setMostrarCambio(!mostrarCambio)}
          className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition text-lg"
        >
          {mostrarCambio ? "Cancelar" : "Cambiar contraseña"}
        </button>
      </div>

      {/* Formulario de cambio de contraseña */}
      {mostrarCambio && (
        <form
          onSubmit={handleSubmitCambio}
          className="mt-8 p-6 border border-blue-200 rounded-2xl bg-white shadow-sm space-y-4"
        >
          <h2 className="text-xl font-semibold text-black mb-2">Cambiar contraseña</h2>

          {/* Contraseña actual */}
          <div className="relative">
            <label className="block text-black font-medium mb-1">Contraseña actual</label>
            <input
              type={verActual ? "text" : "password"}
              value={actual}
              onChange={(e) => setActual(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setVerActual(!verActual)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              {verActual ? "🙈" : "👁️"}
            </button>
          </div>

          {/* Nueva contraseña */}
          <div className="relative">
            <label className="block text-black font-medium mb-1">Nueva contraseña</label>
            <input
              type={verNueva ? "text" : "password"}
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setVerNueva(!verNueva)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              {verNueva ? "🙈" : "👁️"}
            </button>
          </div>

          {/* Confirmar nueva contraseña */}
          <div className="relative">
            <label className="block text-black font-medium mb-1">Confirmar nueva contraseña</label>
            <input
              type={verConfirmar ? "text" : "password"}
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setVerConfirmar(!verConfirmar)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              {verConfirmar ? "🙈" : "👁️"}
            </button>
          </div>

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
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition"
          >
            {cargando ? "Guardando..." : "Guardar nueva contraseña"}
          </button>
        </form>
      )}
    </div>
  );
}

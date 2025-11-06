// AvatarStore.jsx
import React, { useState, useEffect } from "react";
import { FaCoins } from "react-icons/fa";
import { getEstudianteDetalle, getProgresoByEstudiante } from "../../services/logros"; // asegúrate de la ruta
// si usas otro path ajústalo

// Helper para llamadas a endpoints de tienda (comprar/seleccionar)
const getToken = () => localStorage.getItem("token");

const tiendaApiCall = async (endpoint, method = "GET", body = null) => {
  const token = getToken();
  if (!token) throw new Error("Usuario no autenticado.");
  const res = await fetch(`http://localhost:3001/api/tienda/${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : null,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error tienda ${res.status}`);
  }
  return res.json();
};

export default function AvatarStore() {
  const [avatars, setAvatars] = useState([]);
  const [monedas, setMonedas] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState(null);
  const [estudiante, setEstudiante] = useState(null);

  // Obtiene userId desde localStorage.user si existe
  const getUserIdFromStorage = () => {
    try {
      const stored = localStorage.getItem("user");
      if (!stored) {
        // si no hay, intentar extraer del token
        const token = getToken();
        if (!token) return null;
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload?.sub || null;
      }
      const user = JSON.parse(stored);
      return user._id || null;
    } catch (e) {
      return null;
    }
  };

  // Fetch principal: obtiene estudiante -> progresos (monedas) -> tienda avatares
  const fetchTiendaYMonedas = async () => {
    setLoading(true);
    setMensaje(null);
    try {
      const token = getToken();
      if (!token) throw new Error("Usuario no autenticado.");

      const userId = getUserIdFromStorage();
      if (!userId) throw new Error("No se encontró userId en localStorage ni en token.");

      // 1) detalle estudiante
      const estudianteData = await getEstudianteDetalle(userId, token);
      setEstudiante(estudianteData);

      // 2) progresos -> monedas (si hay)
      let monedasUsuario = 0;
      if (estudianteData?._id) {
        const progresoData = await getProgresoByEstudiante(estudianteData._id, token);
        if (Array.isArray(progresoData) && progresoData.length > 0) {
          monedasUsuario = progresoData[0].monedas ?? 0;
        }
      }
      setMonedas(monedasUsuario);

      // 3) obtener avatares de la tienda (este endpoint NO trae monedas)
      const tiendaRes = await fetch("http://localhost:3001/api/tienda/avatares", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!tiendaRes.ok) {
        const err = await tiendaRes.json().catch(() => ({}));
        throw new Error(err.message || "Error cargando tienda");
      }
      const tiendaJson = await tiendaRes.json();

      // Tokenizar imágenes y combinar
      const avatarsWithUrls = await Promise.all(
        (tiendaJson.avatares || []).map(async (avatar) => {
          try {
            const tokenImgRes = await fetch(
              `http://localhost:3001/api/images/tokenize?url=${encodeURIComponent(avatar.imagen)}`
            );
            const tokenData = await tokenImgRes.json();
            return {
              ...avatar,
              imageUrl: `http://localhost:3001/api/images/resolve?token=${tokenData.token}`,
              // mantenemos estado que venga del backend (Comprar / Usar / En Uso)
            };
          } catch (err) {
            console.error("Error tokenizing avatar:", err);
            return { ...avatar, imageUrl: "https://via.placeholder.com/150" };
          }
        })
      );

      // Si el endpoint devuelve avatarEnUsoId, podemos marcar el avatar correspondiente
      const avatarEnUsoId = tiendaJson.avatarEnUsoId || null;
      const avatarsFinal = avatarsWithUrls.map((a) => ({
        ...a,
        estado: avatarEnUsoId && avatarEnUsoId === a._id ? "En Uso" : a.estado || "Comprar",
      }));

      setAvatars(avatarsFinal);
    } catch (err) {
      console.error(err);
      setMensaje({ tipo: "error", texto: err.message || "Error cargando la tienda" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTiendaYMonedas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compra: llama POST /api/tienda/comprar con avatarId (como hacía tu vista anterior)
  const handleComprar = async (avatarId) => {
    setMensaje(null);
    try {
      await tiendaApiCall("comprar", "POST", { avatarId });
      setMensaje({ tipo: "success", texto: "Compra realizada correctamente." });

      // actualizar monedas (re-consultamos progresos y tienda)
      await fetchTiendaYMonedas();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  };

  // Seleccionar para usar (POST /api/tienda/seleccionar)
  const handleUsar = async (avatarId) => {
    setMensaje(null);
    try {
      await tiendaApiCall("seleccionar", "POST", { avatarId });
      setMensaje({ tipo: "success", texto: "Avatar en uso." });

      // re-consultar tienda y monedas
      await fetchTiendaYMonedas();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  };

  const renderBoton = (avatar) => {
    switch (avatar.estado) {
      case "En Uso":
        return (
          <button className="bg-green-500 text-white font-bold py-2 px-4 rounded-full w-full opacity-70 cursor-default">
            EN USO
          </button>
        );
      case "Usar":
        return (
          <button
            onClick={() => handleUsar(avatar._id)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full w-full transition-colors"
          >
            USAR
          </button>
        );
      case "Comprar":
      default:
        {
          const puedeComprar = monedas >= (avatar.precio ?? 0);
          return (
            <button
              onClick={() => handleComprar(avatar._id)}
              disabled={!puedeComprar}
              className={`font-bold py-2 px-4 rounded-full w-full transition-colors ${
                puedeComprar
                  ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              COMPRAR (<FaCoins className="inline-block mb-0.5" /> {avatar.precio})
            </button>
          );
        }
    }
  };

  if (loading) return <p className="text-center">Cargando tienda de avatares...</p>;

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-4xl font-extrabold text-gray-800 mb-6 border-b pb-2">Tienda de Avatares 🛍️</h1>

      {/* Indicador de Monedas */}
      <div className="flex justify-end mb-6">
        <div className="flex items-center gap-2 bg-yellow-400 px-6 py-3 rounded-full shadow-lg text-black font-extrabold text-xl">
          <FaCoins className="text-2xl text-yellow-800" />
          Monedas: {monedas}
        </div>
      </div>

      {/* Mensajes de feedback */}
      {mensaje && (
        <div
          className={`p-4 rounded-lg mb-4 text-center font-semibold ${
            mensaje.tipo === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {/* Galería de Avatares */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-4 bg-gray-50 rounded-xl shadow-inner">
        {avatars.map((avatar) => (
          <div
            key={avatar._id}
            className={`flex flex-col items-center bg-white rounded-2xl shadow-xl p-4 border-4 transition-all ${
              avatar.estado === "En Uso" ? "border-green-400 scale-105" : "border-gray-100 hover:shadow-2xl"
            }`}
          >
            <img
              src={avatar.imageUrl || "https://via.placeholder.com/150"}
              alt={`Avatar ${avatar._id}`}
              className="w-28 h-28 object-cover rounded-full mb-4 ring-2 ring-blue-300 p-1"
            />

            <div className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-1">
              {avatar.estado === "Comprar" && (
                <>
                  Costo: <FaCoins className="text-yellow-500" /> {avatar.precio}
                </>
              )}
              {avatar.estado !== "Comprar" && <span className="text-sm text-green-500">¡Comprado!</span>}
            </div>

            {renderBoton(avatar)}
          </div>
        ))}
      </div>
    </div>
  );
}

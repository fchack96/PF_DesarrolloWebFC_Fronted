// src/services/authService.js
export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const API_ROOT = "http://localhost:3001/api";
const AUTH_URL = `${API_ROOT}/auth`;

/** Cambiar contraseña */
export async function cambiarContrasena(contrasenaActual, contrasenaNueva) {
  const res = await fetch(`${AUTH_URL}/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(), // ✅ usa la cabecera con el token
    },
    body: JSON.stringify({ contrasenaActual, contrasenaNueva }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(data?.message || "No se pudo cambiar la contraseña");

  return data;
}

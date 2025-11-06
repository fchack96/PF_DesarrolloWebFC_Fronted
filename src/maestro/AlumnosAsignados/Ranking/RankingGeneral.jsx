// src/maestro/AlumnosAsignados/Ranking/RankingGeneral.jsx
import { useEffect, useState } from "react";
import { getAuthHeaders } from "../../../services/authService";

export default function RankingGeneral() {
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    cargarRankingGeneral();
  }, []);

  async function cargarRankingGeneral() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("http://localhost:3001/api/progresos/ranking", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Error al obtener el ranking general");

      const data = await res.json();
      setRanking(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "No se pudo cargar el ranking");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">
        Ranking General
      </h1>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-slate-600">Cargando ranking...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {!loading && !error && ranking.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
          No hay datos en el ranking general
        </div>
      )}

      {!loading && !error && ranking.length > 0 && (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="w-full border-collapse bg-white">
            <thead className="bg-indigo-600 text-white">
              <tr>
                <th className="px-4 py-2 text-left">#</th>
                <th className="px-4 py-2 text-left">Nombre</th>
                <th className="px-4 py-2 text-left">Grado</th>
                <th className="px-4 py-2 text-left">Nivel</th>
                <th className="px-4 py-2 text-right">Puntos</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((item, idx) => {
                const estudiante = item.id_estudiante || {};
                const grado = item.id_grado || {};
                return (
                  <tr
                    key={idx}
                    className="border-b last:border-none hover:bg-indigo-50"
                  >
                    <td className="px-4 py-2">{idx + 1}</td>
                    <td className="px-4 py-2 font-medium text-slate-800">
                      {`${estudiante.nombre || ""} ${estudiante.apellido || ""}`}
                    </td>
                    <td className="px-4 py-2">{grado.nombre || "-"}</td>
                    <td className="px-4 py-2">{item.nivel || "-"}</td>
                    <td className="px-4 py-2 text-right font-semibold text-indigo-700">
                      {item.puntos ?? 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  obtenerRankingGeneral,
  obtenerRankingPorGrado,
  obtenerGradoDelUsuario,
} from "../../services/rankingAlumnoService";

export default function Rankings() {
  const [ranking, setRanking] = useState([]);
  const [tipoRanking, setTipoRanking] = useState("grado"); // default al grado del alumno
  const [gradoUsuario, setGradoUsuario] = useState(null);
  const [materiaSeleccionada, setMateriaSeleccionada] = useState("todas");
  const [materiasGrado, setMateriasGrado] = useState([]);

  useEffect(() => {
    const fetchGradoUsuario = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) return;

      const user = JSON.parse(storedUser);
      const gradoUsuarioData = await obtenerGradoDelUsuario(user._id);
      setGradoUsuario(gradoUsuarioData);

      if (gradoUsuarioData?._id) {
        // Llamada al endpoint de grado para obtener todas las materias
        const response = await axios.get(`http://localhost:3001/api/grados/${gradoUsuarioData._id}`);
        const gradoCompleto = response.data;

        setMateriasGrado(gradoCompleto.id_materias || []);

        // Ranking inicial del grado (todas las materias)
        const rankingPorGrado = await obtenerRankingPorGrado(gradoUsuarioData._id);
        setRanking(rankingPorGrado.filter(item => item.id_estudiante));
      }
    };

    fetchGradoUsuario();
  }, []);

  const cargarRankingGeneral = async () => {
    setTipoRanking("general");
    setMateriaSeleccionada("todas");
    const data = await obtenerRankingGeneral();
    setRanking(data.filter(item => item.id_estudiante));
  };

  // Cuando se selecciona una materia
  const handleMateriaChange = async (e) => {
    const idMateria = e.target.value;
    setMateriaSeleccionada(idMateria);

    if (gradoUsuario) {
      const data =
        idMateria === "todas"
          ? await obtenerRankingPorGrado(gradoUsuario._id)
          : await obtenerRankingPorGrado(gradoUsuario._id, idMateria);

      setRanking(data.filter(item => item.id_estudiante));
    }
  };

  const colorFila = (index) => {
    switch (index) {
      case 0:
        return "bg-yellow-200";
      case 1:
        return "bg-gray-300";
      case 2:
        return "bg-orange-200";
      default:
        return "hover:bg-gray-100";
    }
  };

  // Ordenamos por puntos descendente
  const rankingOrdenado = [...ranking].sort((a, b) => (b.puntos ?? 0) - (a.puntos ?? 0));

  return (
    <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen rounded-lg shadow-lg">
      <h1 className="text-4xl font-extrabold mb-6 text-center text-gray-800">
        🏆 Ranking de Estudiantes
      </h1>

      {/* Botón para ranking general y select de materias */}
      <div className="flex justify-center mb-6 gap-4">
        <button
          onClick={cargarRankingGeneral}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg shadow-md hover:bg-blue-600 transition-all"
        >
          Ver Ranking General
        </button>

        {tipoRanking === "grado" && materiasGrado.length > 0 && (
          <select
            value={materiaSeleccionada}
            onChange={handleMateriaChange}
            className="px-4 py-2 border rounded-lg text-gray-700"
          >
            <option value="todas">Todas las materias</option>
            {materiasGrado.map((materia) => (
              <option key={materia._id} value={materia._id}>
                {materia.nombre}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto shadow-lg rounded-xl bg-white">
        <table className="min-w-full rounded-xl">
          <thead className="bg-gradient-to-r from-purple-300 to-purple-500 text-white">
            <tr>
              <th className="py-3 px-4 border-b font-semibold text-left">#</th>
              <th className="py-3 px-4 border-b font-semibold text-left">Nombre</th>
              <th className="py-3 px-4 border-b font-semibold text-left">Grado</th>
              <th className="py-3 px-4 border-b font-semibold text-left">Materia</th>
              <th className="py-3 px-4 border-b font-semibold text-left">Nivel</th>
              <th className="py-3 px-4 border-b font-semibold text-left">Puntos</th>
            </tr>
          </thead>
          <tbody>
            {rankingOrdenado.length > 0 ? (
              rankingOrdenado.map((item, index) => (
                <tr
                  key={item._id}
                  className={`${colorFila(index)} transition-colors duration-200 hover:scale-105`}
                >
                  <td className="py-2 px-4 border-b font-medium text-gray-800">{index + 1}</td>
                  <td className="py-2 px-4 border-b text-gray-900 font-semibold">
                    {item.id_estudiante
                      ? `${item.id_estudiante.nombre} ${item.id_estudiante.apellido}`
                      : "Sin estudiante"}
                  </td>
                  <td className="py-2 px-4 border-b text-gray-700">
                    {item.id_grado ? item.id_grado.nombre : "Sin grado"}
                  </td>
                  <td className="py-2 px-4 border-b text-gray-700">
                    {item.id_materia ? item.id_materia.nombre : "Sin materia"}
                  </td>
                  <td className="py-2 px-4 border-b text-blue-600 font-medium">{item.nivel ?? "-"}</td>
                  <td className="py-2 px-4 border-b text-green-600 font-bold">{item.puntos ?? "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="py-4 text-center text-gray-500">
                  No hay datos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

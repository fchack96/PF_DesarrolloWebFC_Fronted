// src/alumno/materias/materias.jsx
import { useEffect, useState } from "react";
import { getEstudianteByUsuarioId } from "../../services/estudianteService";
import { getGradoById } from "../../services/gradoService";
import { NavLink } from "react-router-dom";

export default function Materias() {
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarMaterias() {
      try {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return setLoading(false);

        const user = JSON.parse(storedUser);
        const estudiante = await getEstudianteByUsuarioId(user._id);

        if (!estudiante?.id_grado?._id) return setLoading(false);

        const gradoData = await getGradoById(estudiante.id_grado._id);

        if (gradoData.id_materias) setMaterias(gradoData.id_materias);
      } catch (err) {
        console.error("Error cargando materias:", err);
      } finally {
        setLoading(false);
      }
    }

    cargarMaterias();
  }, []);

  if (loading) {
    return <p className="text-gray-600 text-center mt-4">Cargando materias...</p>;
  }

  if (materias.length === 0) {
    return <p className="text-red-500 text-center mt-4">No tienes materias asignadas.</p>;
  }

  return (
    <div className="materias-list">
      {materias.map((materia) => (
        <NavLink
          key={materia._id}
          to={`/alumno/materias/${materia._id}/quizes`}
          className="alumno-link"
        >
          {materia.nombre}
        </NavLink>
      ))}
    </div>
  );
}
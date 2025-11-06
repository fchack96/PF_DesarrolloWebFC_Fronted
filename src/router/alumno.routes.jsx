import { Navigate } from "react-router-dom";
import Protected from "./Protected.jsx";
import Alumno from "../alumno/alumno.jsx";
import Dashboard from "../alumno/dashboard/dashboard.jsx";
import Materias from "../alumno/materias/materias.jsx";
import Perfilestu from "../alumno/perfilestu/perfiles.jsx";
import Quizes from "../alumno/quizes/quizes.jsx";
import Rankings from "../alumno/rankings/rankings.jsx";
import Tienda from "../alumno/tienda/AvatarStore.jsx";
import Responder from "../alumno/quizes/responderQuiz.jsx";

export const alumnoRoutes = [
  {
    path: "/alumno",
    element: (
      <Protected allow="alumno">
        <Alumno />
      </Protected>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },

      { path: "dashboard", element: <Dashboard /> },
      { path: "perfil", element: <Perfilestu /> },
      { path: "materias", element: <Materias /> },

      // Mostrar los quizzes de una materia específica
      { path: "materias/:materiaId/quizes", element: <Quizes /> },

      // Responder un quiz específico (opcional, si quieres manejar quiz individual)
      { path: "materias/:materiaId/quizes/:quizId", element: <Responder /> },

      { path: "rankings", element: <Rankings /> },
      { path: "tienda", element: <Tienda /> },
    ],
  },
];

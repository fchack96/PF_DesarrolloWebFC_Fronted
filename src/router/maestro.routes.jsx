// src/router/maestro.routes.jsx
import { Navigate } from "react-router-dom";
import Protected from "./Protected.jsx";

// Vistas del maestro
import Maestro from "../maestro/maestro.jsx";
import Dashboard from "../maestro/dashboard/dashboard.jsx";
import Materia from "../maestro/materia/materia.jsx";
import Grados from "../maestro/Grados/grados.jsx";

// Alumnos
import ListaAlumnos from "../maestro/alumnos/ListaAlumnos.jsx";
import DetalleAlumno from "../maestro/alumnos/DetalleAlumnos.jsx";

// Quizzes
import Quizz from "../maestro/Quizzes/quizz.jsx";
import CrearQuizz from "../maestro/Quizzes/CrearQuizz/CrearQuizz.jsx";
import MisQuizzes from "../maestro/Quizzes/MisQuizzes.jsx"; // AGREGAR ESTA LÍNEA
import DetalleQuiz from "../maestro/Quizzes/DetalleQuiz.jsx";  // NUEVO COMPONENTE
import EditarQuiz from "../maestro/Quizzes/EditarQuiz.jsx";    // NUEVO COMPONENTE

// Ranking
import SeleccionarTipoRanking from "../maestro/AlumnosAsignados/Ranking/SeleccionarTipoRanking.jsx";
import SeleccionarQuizEspecifico from "../maestro/AlumnosAsignados/Ranking/SeleccionarQuizEspecifico.jsx";
import Ranking from "../maestro/AlumnosAsignados/Ranking/ranking.jsx";
import RankingGeneral from "../maestro/AlumnosAsignados/Ranking/RankingGeneral.jsx";
import RankingGrado from "../maestro/AlumnosAsignados/Ranking/RankingGrado.jsx";
import Perfil from "../maestro/perfil/Perfil";

export const maestroRoutes = [
  {
    path: "/maestro",
    element: (
      <Protected allow="maestro">
        <Maestro />
      </Protected>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },

      { path: "dashboard", element: <Dashboard /> },

      { path: "materias/lista", element: <Materia /> },


      { path: "grados/lista", element: <Grados /> },

      // Alumnos
      { path: "alumnos/ver", element: <ListaAlumnos /> },
      { path: "alumnos/:id", element: <DetalleAlumno /> },

      // Ranking
      { path: "alumnos/ranking", element: <SeleccionarTipoRanking /> },
      { path: "alumnos/ranking/quiz", element: <SeleccionarQuizEspecifico /> },
      { path: "alumnos/ranking/ver", element: <Ranking /> },
      { path: "alumnos/ranking/general", element: <RankingGeneral /> },
      { path: "alumnos/ranking/grado", element: <RankingGrado /> },
      { path: "perfil", element: <Perfil /> },

      // Quizzes
      { path: "quiz", element: <Quizz /> },
      { path: "quiz/crear", element: <CrearQuizz /> },
      { path: "quiz/misquiz", element: <MisQuizzes /> }, // AGREGAR ESTA LÍNEA

      // Nuevas rutas para Detalle y Editar Quiz
      { path: "quiz/detalle/:id", element: <DetalleQuiz /> },  // NUEVA RUTA PARA DETALLE DE QUIZZ
      { path: "quiz/editar/:id", element: <EditarQuiz /> },    // NUEVA RUTA PARA EDITAR QUIZZ
    ],
  },
];

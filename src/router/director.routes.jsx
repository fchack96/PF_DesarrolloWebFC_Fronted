import { Navigate } from "react-router-dom";
import Director from "../director/director.jsx";
import Protected from "./Protected.jsx";

import CrearGrado from "../director/asignaciones/creargrado/creargrado.jsx";
import CrearMaterias from "../director/asignaciones/crearmaterias/crearmaterias.jsx";
import CrearUsuario from "../director/crearusuario/crearusuario/crearusuario.jsx";
import VerAlumnos from "../director/crearusuario/veralumnos/veralumnos.jsx";
import VerMaestros from "../director/crearusuario/vermaestros/vermaestros.jsx";
import Dashboard from "../director/dashboard/dashboard.jsx";
import MiPerfil from "../director/miperfil/miperfil.jsx";

export const directorRoutes = [
  {
    path: "/director",
    element: (
      <Protected allow="director">
        <Director />
      </Protected>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },

      // Dashboard
      { path: "dashboard", element: <Dashboard /> },

      // Asignaciones
      { path: "asignaciones/crearmaterias", element: <CrearMaterias /> },
      { path: "asignaciones/creargrado",    element: <CrearGrado /> },

      // Usuarios
      { path: "usuarios/crear", element: <CrearUsuario /> },
      { path: "usuarios/veralumnos", element: <VerAlumnos /> },
      { path: "usuarios/vermaestros", element: <VerMaestros /> },
      
      
      // Perfil
      { path: "perfil", element: <MiPerfil /> },
    ],
  },
];

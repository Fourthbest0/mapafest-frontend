import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Envuelve cualquier <Route> que quieras proteger.
// Uso básico (solo pide estar logueado):
//   <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />
//
// Uso con permiso específico (Parte 3: control de acceso):
//   <Route path="/admin" element={
//     <RutaProtegida permisoRequerido="gestionar_usuarios"><Admin /></RutaProtegida>
//   } />
export default function RutaProtegida({ children, permisoRequerido }) {
  const { estaAutenticado, tienePermiso, cargando } = useAuth();
  const location = useLocation();

  // Mientras se revisa si había sesión guardada en localStorage,
  // no decidimos nada todavía (evita un parpadeo hacia /login).
  if (cargando) {
    return null;
  }

  // Caso 1: ni siquiera hay sesión -> a la pantalla de login.
  // Guardamos "from" para poder regresar a esta misma URL después de loguearse.
  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Caso 2: hay sesión, pero le falta el permiso -> pantalla de "no autorizado".
  // Esto es justo la protección contra "acceso directo por URL": aunque
  // alguien escriba /admin a mano en la barra de direcciones, esto lo detiene.
  if (permisoRequerido && !tienePermiso(permisoRequerido)) {
    return <Navigate to="/no-autorizado" replace />;
  }

  return children;
}

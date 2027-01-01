import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Admin.css";

// Hub del panel admin. No exige un permiso puntual (RutaProtegida lo monta
// solo con login), y cada tarjeta se muestra según el permiso real del
// usuario. Así un rol "Moderador de eventos" con solo aprobar_eventos ve
// nada más esa tarjeta, sin poder entrar a gestión de usuarios.
export default function Admin() {
  const { tienePermiso } = useAuth();

  const secciones = [
    {
      to: "/admin/eventos",
      permiso: "aprobar_eventos",
      titulo: "Eventos",
      descripcion: "Aprobar o rechazar eventos enviados por organizadores.",
    },
    {
      to: "/admin/usuarios",
      permiso: "gestionar_usuarios",
      titulo: "Usuarios",
      descripcion: "Gestionar roles y permisos de usuarios.",
    },
    {
      to: "/admin/reportes",
      permiso: "aprobar_eventos",
      titulo: "Reportes",
      descripcion: "Reportes de eventos enviados desde la app móvil.",
    },
  ];

  const seccionesVisibles = secciones.filter((s) => tienePermiso(s.permiso));

  return (
    <div className="admin-hub">
      <h1 className="admin-hub__titulo">Panel de Administración</h1>

      {seccionesVisibles.length === 0 && (
        <p className="admin-hub__vacio">
          Tu cuenta no tiene permisos de administración asignados.
        </p>
      )}

      <div className="admin-hub__grid">
        {seccionesVisibles.map((seccion) => (
          <Link key={seccion.to} to={seccion.to} className="admin-hub__card">
            <h2>{seccion.titulo}</h2>
            <p>{seccion.descripcion}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
import { apiFetch } from "./api";

// Trae la lista de usuarios, opcionalmente filtrada por nombre/correo.
export async function obtenerUsuarios(buscar, token) {
  const query = buscar ? `?buscar=${encodeURIComponent(buscar)}` : "";
  return apiFetch(`/usuarios${query}`, { token });
}

// Catálogo de roles disponibles, para alimentar el <select> de cada fila.
export async function obtenerRoles(token) {
  return apiFetch(`/usuarios/roles`, { token });
}

// Cambia el rol de un usuario.
export async function cambiarRolUsuario(id, rolId, token) {
  return apiFetch(`/usuarios/${id}/rol`, {
    method: "PATCH",
    body: { rol_id: rolId },
    token,
  });
}

// Activa o desactiva un usuario.
export async function cambiarEstadoUsuario(id, activo, token) {
  return apiFetch(`/usuarios/${id}/activo`, {
    method: "PATCH",
    body: { activo },
    token,
  });
}

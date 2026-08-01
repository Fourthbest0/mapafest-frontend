import { apiFetch } from "./api";

// GET /favoritos - requiere token, regresa mis eventos favoritos
// (ya con los datos del evento incluidos, según favoritosRoutes.js)
export async function obtenerMisFavoritos(token) {
  return apiFetch("/favoritos", { token });
}

// POST /favoritos - solo funciona con evento_id de la tabla local
// `eventos` (FK). Eventos de Ticketmaster no se pueden favoritear
// a menos que exista un proceso de sync que los inserte primero.
export async function agregarFavorito(evento_id, token) {
  return apiFetch("/favoritos", {
    method: "POST",
    body: { evento_id },
    token,
  });
}

// DELETE /favoritos/:evento_id
export async function quitarFavorito(evento_id, token) {
  return apiFetch(`/favoritos/${evento_id}`, {
    method: "DELETE",
    token,
  });
}

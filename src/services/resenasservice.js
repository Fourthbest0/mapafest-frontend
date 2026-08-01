import { apiFetch } from "./api";

// GET /resenas/evento/:evento_id - público, no requiere token
export async function obtenerResenasEvento(evento_id) {
  return apiFetch(`/resenas/evento/${evento_id}`);
}

// GET /resenas/mias - requiere token, regresa mis reseñas
// (con nombre del evento incluido, según resenasRoutes.js)
export async function obtenerMisResenas(token) {
  return apiFetch("/resenas/mias", { token });
}

// POST /resenas - requiere token y permiso crear_resena.
// El backend hace UPSERT (ON CONFLICT usuario_id+evento_id), así que
// si el usuario ya reseñó este evento, esto actualiza su reseña
// en vez de tronar.
export async function crearResena({ evento_id, calificacion, comentario }, token) {
  return apiFetch("/resenas", {
    method: "POST",
    body: { evento_id, calificacion, comentario },
    token,
  });
}

// DELETE /resenas/:id - solo borra si la reseña es del usuario dueño del token
export async function eliminarResena(id, token) {
  return apiFetch(`/resenas/${id}`, {
    method: "DELETE",
    token,
  });
}

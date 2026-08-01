import { apiFetch } from "./api";

// Trae los eventos locales ya aprobados (organizadores).
// GET /eventos es público y solo regresa estado = 'aprobado'.
export async function obtenerEventosLocales(categoria) {
  const query = categoria ? `?categoria=${categoria}` : "";
  return apiFetch(`/eventos${query}`);
}

// Trae el catálogo real de géneros musicales que maneja Ticketmaster,
// para alimentar el autocompletado del filtro (en vez de una lista fija).
export async function obtenerGenerosDisponibles() {
  const data = await apiFetch(`/eventos/ticketmaster/generos`);
  return data.generos || [];
}

// Trae eventos de la Discovery API de Ticketmaster, vía nuestro backend
// (el backend es el que trae la apikey, nunca se expone al frontend).
export async function buscarEventosTicketmaster({ ciudad, keyword, genero } = {}) {
  const params = new URLSearchParams();
  if (ciudad) params.append("ciudad", ciudad);
  if (keyword) params.append("keyword", keyword);
  if (genero) params.append("genero", genero);

  const query = params.toString() ? `?${params.toString()}` : "";
  const data = await apiFetch(`/eventos/ticketmaster/buscar${query}`);
  return data.eventos || [];
}

// Combina ambas fuentes en un solo arreglo, con una key única
// para que React no truene por ids repetidos entre fuentes distintas.
export async function obtenerTodosLosEventos(categoria, genero) {
  const [locales, ticketmaster] = await Promise.all([
    obtenerEventosLocales(categoria),
    buscarEventosTicketmaster({ genero }),
  ]);

  const eventosLocales = locales.map((e) => ({
    ...e,
    key: `local-${e.id}`,
  }));

  const eventosTicketmaster = ticketmaster
    .filter((e) => !categoria || e.categoria === categoria)
    .map((e) => ({
      ...e,
      key: `tm-${e.ticketmaster_id}`,
    }));

  return [...eventosLocales, ...eventosTicketmaster];
}

// ============================================
// Panel admin — aprobar/rechazar eventos
// Requieren token porque pegan a rutas protegidas con verificarToken.
// ============================================

// Trae eventos por estado para el panel admin.
// estado: "pendiente" | "aprobado" | "rechazado" (default: "pendiente")
export async function obtenerEventosPorEstado(estado = "pendiente", token) {
  return apiFetch(`/eventos/admin/eventos?estado=${estado}`, { token });
}

// Aprueba un evento pendiente.
export async function aprobarEvento(id, token) {
  return apiFetch(`/eventos/${id}/estado`, {
    method: "PATCH",
    body: { estado: "aprobado" },
    token,
  });
}

// Rechaza un evento pendiente, con motivo obligatorio.
export async function rechazarEvento(id, motivoRechazo, token) {
  return apiFetch(`/eventos/${id}/estado`, {
    method: "PATCH",
    body: { estado: "rechazado", motivo_rechazo: motivoRechazo },
    token,
  });
}

// ============================================
// Perfil — "Mis eventos" del usuario logueado
// ============================================

// Trae TODOS los eventos que el usuario logueado organizó,
// sin importar el estado (pendiente/aprobado/rechazado).
export async function obtenerMisEventos(token) {
  return apiFetch(`/eventos/mias`, { token });
}

// Edita un evento propio (o cualquiera si tenés editar_evento).
export async function editarEvento(id, datos, token) {
  return apiFetch(`/eventos/${id}`, {
    method: "PUT",
    body: datos,
    token,
  });
}

// Elimina un evento propio (o cualquiera si tenés eliminar_evento).
export async function eliminarEvento(id, token) {
  return apiFetch(`/eventos/${id}`, {
    method: "DELETE",
    token,
  });
}
import { apiFetch } from "./api";

// Trae los reportes que la app móvil escribe en Firestore, vía el
// backend (firebase-admin). Requiere token con permiso aprobar_eventos.
export async function obtenerReportes(token) {
  const data = await apiFetch("/reportes", { token });
  return data.reportes || [];
}

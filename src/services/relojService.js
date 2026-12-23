import { apiFetch } from "./api";

// POST /auth/reloj/codigo - requiere token, regresa { codigo, expira_en }.
// El código (6 dígitos, 5 minutos, un solo uso) se escribe en el reloj.
export async function generarCodigoReloj(token) {
  return apiFetch("/auth/reloj/codigo", { method: "POST", token });
}

// Todas las llamadas al backend pasan por aquí, así solo hay
// un lugar donde cambiar la URL base si algún día cambia el puerto
// o se sube a producción.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

// api.js no es un componente, así que no puede usar useAuth() ni
// useNavigate() directamente. En vez de eso, AuthContext se "suscribe"
// aquí una sola vez (al montar la app) pasando su función logout().
// Cuando cualquier fetch reciba un 401, avisamos a ese suscriptor para
// que limpie la sesión — así no queda un token muerto en localStorage
// haciendo que el Navbar siga mostrando al usuario como logueado.
let manejador401 = null;

export function registrarManejador401(fn) {
  manejador401 = fn;
}

export async function apiFetch(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    // Tomamos el mensaje de error que manda el backend (ej. "Correo o
    // contraseña incorrectos") para mostrarlo tal cual en el formulario.
    const mensaje = datos?.mensaje || datos?.error || "Ocurrió un error inesperado.";
    const error = new Error(mensaje);
    error.status = respuesta.status;

    // Token vencido o inválido: limpiamos la sesión. No lo hacemos en
    // el login (token === undefined) para no disparar esto por un
    // simple "correo o contraseña incorrectos".
    if (respuesta.status === 401 && token && manejador401) {
      manejador401();
    }

    throw error;
  }

  return datos;
}
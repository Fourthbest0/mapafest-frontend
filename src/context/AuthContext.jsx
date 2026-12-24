import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, registrarManejador401 } from "../services/api";

const AuthContext = createContext(null);

// Guardamos el token en localStorage para que la sesión sobreviva
// si el usuario recarga la página. El trade-off: localStorage es
// legible por cualquier script que corra en tu página (riesgo de XSS).
// Para un proyecto de curso es un trade-off aceptable; en producción
// real se preferiría una cookie httpOnly que el backend controla.
const STORAGE_KEY = "mapafest_auth";

// Revisa el "exp" del JWT sin verificar la firma (el backend es quien
// valida de verdad). Devuelve true solo si el token ya venció; si no se
// puede leer el payload se asume válido y el backend decidirá.
function tokenExpirado(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4)));
    return payload.exp ? payload.exp * 1000 <= Date.now() : false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al montar la app, revisamos si ya había una sesión guardada
  useEffect(() => {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      try {
        const { usuario, token } = JSON.parse(guardado);
        // Si el JWT ya venció no restauramos la sesión: antes se quedaba
        // "logueado" hasta que alguna llamada recibiera 401 (ej. al
        // entrar al perfil). Mejor borrarla desde el inicio.
        if (tokenExpirado(token)) {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          setUsuario(usuario);
          setToken(token);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setCargando(false);
  }, []);

  async function login(email, password) {
    const datos = await apiFetch("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    setUsuario(datos.usuario);
    setToken(datos.token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ usuario: datos.usuario, token: datos.token }));

    return datos.usuario;
  }

  async function registrar(nombre, email, password) {
    // El registro no inicia sesión automáticamente, para que quede claro
    // en tu demo que son dos pasos distintos (registro y luego login).
    return apiFetch("/auth/registro", {
      method: "POST",
      body: { nombre, email, password },
    });
  }

  function logout() {
    setUsuario(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  // Se suscribe UNA sola vez: cuando api.js detecte un 401 en cualquier
  // llamada de la app, va a llamar a este logout automáticamente. Así
  // el token vencido no se queda "vivo" en localStorage mostrando al
  // usuario como logueado cuando en realidad el backend ya lo rechazó.
  useEffect(() => {
    registrarManejador401(logout);
  }, []);

  // Helper para saber si el usuario logueado tiene cierto permiso
  function tienePermiso(permiso) {
    return usuario?.permisos?.includes(permiso) ?? false;
  }

  const value = {
    usuario,
    token,
    cargando,
    estaAutenticado: !!token,
    login,
    registrar,
    logout,
    tienePermiso,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook para consumir el contexto desde cualquier componente
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>");
  }
  return context;
}
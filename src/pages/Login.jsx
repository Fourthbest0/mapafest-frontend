import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CampoPassword from "../components/CampoPassword";
import "./Auth.css";

const ICONO_ALERTA = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 20h20L12 3Z" />
    <line x1="12" y1="9" x2="12" y2="14" />
    <line x1="12" y1="17" x2="12" y2="17.01" />
  </svg>
);

const ICONO_RELOJ = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 16 14" />
  </svg>
);

// El backend regresa mensajes genéricos a propósito ("Correo o
// contraseña incorrectos"). Cuando el mensaje habla de un bloqueo
// temporal por intentos fallidos, le damos un tratamiento visual
// distinto (más calmado, con contexto) en vez del rojo de error normal.
// No asumimos el texto exacto ni el tiempo — solo detectamos el patrón.
function tipoDeError(mensaje) {
  if (!mensaje) return null;
  return /bloque|espera|intento|minuto/i.test(mensaje) ? "bloqueo" : "credenciales";
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Si veníamos de una ruta protegida (ej. intentaron entrar a /admin),
  // después de loguearse los regresamos ahí. Si no, al home.
  const destino = location.state?.from?.pathname || "/";
  const tipoError = tipoDeError(error);

  async function manejarEnvio(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);

    try {
      await login(email, password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mf-auth-page">
      <div className="mf-auth-card">
        <form onSubmit={manejarEnvio} className="mf-auth-form">
          <h2 className="mf-auth-titulo">Iniciar sesión</h2>

          {error && (
            <div className={`mf-auth-alerta mf-auth-alerta--${tipoError === "bloqueo" ? "bloqueo" : "error"}`}>
              <span className="mf-auth-alerta-icono" aria-hidden="true">
                {tipoError === "bloqueo" ? ICONO_RELOJ : ICONO_ALERTA}
              </span>
              <div>
                <p className="mf-auth-alerta-texto">{error}</p>
                {tipoError === "bloqueo" && (
                  <p className="mf-auth-alerta-ayuda">
                    Es una medida de seguridad tras varios intentos fallidos. Vuelve a intentarlo en unos minutos.
                  </p>
                )}
              </div>
            </div>
          )}

          <label className="mf-auth-campo">
            Correo
            <input
              className="mf-auth-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="mf-auth-campo">
            Contraseña
            <CampoPassword
              className="mf-auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="mf-auth-btn" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>

          <p className="mf-auth-footer">
            ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
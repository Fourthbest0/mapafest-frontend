import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CampoPassword from "../components/CampoPassword";
import "./Auth.css";

const ICONO_CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 12 9 17 20 6" />
  </svg>
);

const ICONO_PENDIENTE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

const ICONO_ALERTA = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 2 20h20L12 3Z" />
    <line x1="12" y1="9" x2="12" y2="14" />
    <line x1="12" y1="17" x2="12" y2="17.01" />
  </svg>
);

const ICONO_EXITO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <polyline points="8 12 11 15 16 9" />
  </svg>
);

// Reglas de contraseña evaluadas en vivo mientras el usuario escribe.
const REGLAS_PASSWORD = [
  { id: "longitud", label: "Mínimo 8 caracteres", cumple: (p) => p.length >= 8 },
  { id: "mayuscula", label: "Una letra mayúscula", cumple: (p) => /[A-Z]/.test(p) },
  { id: "minuscula", label: "Una letra minúscula", cumple: (p) => /[a-z]/.test(p) },
  { id: "numero", label: "Un número", cumple: (p) => /[0-9]/.test(p) },
];

// El backend regresa el mensaje de error tal cual (ej. "correo ya
// registrado"). No inventamos un chequeo en vivo contra el backend —
// solo detectamos si el mensaje habla del correo para resaltar ese
// campo en vez de solo mostrar el texto suelto.
function esConflictoDeCorreo(mensaje) {
  return !!mensaje && /correo|email/i.test(mensaje);
}

export default function Registro() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { registrar } = useAuth();
  const navigate = useNavigate();
  const conflictoCorreo = esConflictoDeCorreo(error);

  async function manejarEnvio(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);

    try {
      await registrar(nombre, email, password);
      setMensaje("Cuenta creada. Ya puedes iniciar sesión.");
      // Pequeña pausa para que se alcance a leer el mensaje antes de redirigir
      setTimeout(() => navigate("/login"), 1200);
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
          <h2 className="mf-auth-titulo">Crear cuenta</h2>

          {error && (
            <div className="mf-auth-alerta mf-auth-alerta--error">
              <span className="mf-auth-alerta-icono" aria-hidden="true">{ICONO_ALERTA}</span>
              <p className="mf-auth-alerta-texto">{error}</p>
            </div>
          )}

          {mensaje && (
            <div className="mf-auth-alerta mf-auth-alerta--exito">
              <span className="mf-auth-alerta-icono" aria-hidden="true">{ICONO_EXITO}</span>
              <p className="mf-auth-alerta-texto">{mensaje}</p>
            </div>
          )}

          <label className="mf-auth-campo">
            Nombre
            <input
              className="mf-auth-input"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </label>

          <label className="mf-auth-campo">
            Correo
            <input
              className={`mf-auth-input ${conflictoCorreo ? "mf-auth-input--conflicto" : ""}`}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              required
            />
          </label>

          <label className="mf-auth-campo">
            Contraseña
            <CampoPassword
              className="mf-auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
            <ul className="mf-auth-checklist">
              {REGLAS_PASSWORD.map((regla) => {
                const ok = regla.cumple(password);
                return (
                  <li
                    key={regla.id}
                    className={`mf-auth-checklist-item ${ok ? "mf-auth-checklist-item--ok" : ""}`}
                  >
                    <span className="mf-auth-checklist-icono" aria-hidden="true">
                      {ok ? ICONO_CHECK : ICONO_PENDIENTE}
                    </span>
                    {regla.label}
                  </li>
                );
              })}
            </ul>
          </label>

          <button type="submit" className="mf-auth-btn" disabled={enviando}>
            {enviando ? "Creando..." : "Registrarme"}
          </button>

          <p className="mf-auth-footer">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
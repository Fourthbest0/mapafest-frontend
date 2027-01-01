import { useState } from "react";

const ICONO_OJO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const ICONO_OJO_TACHADO = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

// Input de contraseña con botón para ver/ocultar el texto.
// Acepta las mismas props que un <input> (value, onChange, required...).
export default function CampoPassword(props) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="mf-auth-password">
      <input
        {...props}
        type={visible ? "text" : "password"}
      />
      <button
        type="button"
        className="mf-auth-ojo"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={visible}
      >
        {visible ? ICONO_OJO_TACHADO : ICONO_OJO}
      </button>
    </span>
  );
}

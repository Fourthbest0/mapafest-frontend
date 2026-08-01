import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { usuario, estaAutenticado, tienePermiso, logout } = useAuth()
  const navigate = useNavigate()

  function manejarLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="mf-navbar">
      <h1 className="mf-navbar-logo">MapaFest</h1>

      <div className="mf-navbar-links">
        <Link to="/" className="mf-navbar-link">Inicio</Link>
        <Link to="/mapa" className="mf-navbar-link">Mapa</Link>

        <div
          className="mf-navbar-dropdown"
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
        >
          <button className="mf-navbar-dropdown-btn">Explorar ▾</button>

          {isOpen && (
            <div className="mf-navbar-dropdown-menu">
              {/* Van con ?categoria=... — MapaEventos.jsx lo lee directo
                  de la URL (sin useState propio) en cada render. */}
              <Link to="/mapa?categoria=pagado" className="mf-navbar-dropdown-item" onClick={() => setIsOpen(false)}>
                Eventos Pagados
              </Link>
              <Link to="/mapa?categoria=gratuito" className="mf-navbar-dropdown-item" onClick={() => setIsOpen(false)}>
                Eventos Gratuitos
              </Link>
              {/*
                TODO (Fase 1.5): cuando exista el formulario real de
                registro de eventos, cambiar este destino de /contacto
                a /registrar-evento.
              */}
              <Link to="/registrar-evento" className="mf-navbar-dropdown-item" onClick={() => setIsOpen(false)}>
                Registrar Evento
              </Link>
            </div>
          )}
        </div>

        <Link to="/contacto" className="mf-navbar-link">Contacto</Link>

        {estaAutenticado ? (
          <div className="mf-navbar-sesion">
            {(tienePermiso("aprobar_eventos") || tienePermiso("gestionar_usuarios")) && (
              <Link to="/admin" className="mf-navbar-link">Admin</Link>
            )}
            <Link to="/perfil" className="mf-navbar-usuario">Hola, {usuario.nombre}</Link>
            <button onClick={manejarLogout} className="mf-navbar-logout-btn">
              Cerrar sesión
            </button>
          </div>
        ) : (
          <Link to="/login" className="mf-navbar-link">
            Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar
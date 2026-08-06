import { Link } from 'react-router-dom'
import CarruselTemporada from '../components/CarruselTemporada'
import './Home.css'

// Función que decide la temporada según el mes actual.
// Nota: ya no cambia colores por temporada — la identidad visual de
// MapaFest es fija (paleta --mf-*), nomás varía el texto/ícono del badge.
function obtenerTemporada() {
  const mes = new Date().getMonth()

  if (mes === 11 || mes === 0 || mes === 1) {
    return {
      clave: 'invierno',
      nombre: 'Temporada de Invierno',
      mensaje: 'Los mejores eventos de fin de año en México',
    }
  } else if (mes >= 2 && mes <= 4) {
    return {
      clave: 'primavera',
      nombre: 'Temporada de Primavera',
      mensaje: 'Festivales al aire libre y conciertos de primavera',
    }
  } else if (mes >= 5 && mes <= 7) {
    return {
      clave: 'verano',
      nombre: 'Temporada de Verano',
      mensaje: 'La temporada más activa de festivales en México',
    }
  } else {
    return {
      clave: 'otono',
      nombre: 'Temporada de Otoño',
      mensaje: 'Festivales culturales y eventos de temporada',
    }
  }
}

// Iconos de línea, mismo trazo (stroke 1.5, currentColor) para que
// hereden el color ámbar del badge sin necesidad de assets externos.
const ICONOS_TEMPORADA = {
  invierno: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="4" y1="7" x2="20" y2="17" />
      <line x1="20" y1="7" x2="4" y2="17" />
    </svg>
  ),
  primavera: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21V10" />
      <path d="M12 10c0-4 3-6 7-6 0 4-3 7-7 6Z" />
      <path d="M12 14c0-3-3-5-7-5 0 3 3 6 7 5Z" />
    </svg>
  ),
  verano: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.2" y1="4.2" x2="6.3" y2="6.3" />
      <line x1="17.7" y1="17.7" x2="19.8" y2="19.8" />
      <line x1="4.2" y1="19.8" x2="6.3" y2="17.7" />
      <line x1="17.7" y1="6.3" x2="19.8" y2="4.2" />
    </svg>
  ),
  otono: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 3c0 9-6 15-15 15C6 9 12 3 21 3Z" />
      <path d="M9 15 21 3" />
    </svg>
  ),
}

// Acento por temporada — SOLO vive en este componente, vía CSS var
// (--temporada-accent) puesta inline en el wrapper. No toca --mf-*
// globales, así que el resto del sitio (mapa, admin, perfil) no se
// entera de que esto existe. Reciclamos 3 de los acentos de marca ya
// existentes; para otoño metemos el único color nuevo (terracota),
// pensado nomás para este uso puntual.
const ACENTO_TEMPORADA = {
  invierno: 'var(--mf-cian)',
  primavera: 'var(--mf-magenta)',
  verano: 'var(--mf-ambar)',
  otono: '#E8623C',
}

function Home() {
  const temporada = obtenerTemporada()
  const acento = ACENTO_TEMPORADA[temporada.clave]

  return (
    <div className="mf-home" style={{ '--temporada-accent': acento }}>
      <div className="mf-home-hero">
        <div className="mf-home-badge">
          <span className="mf-home-badge-icono" aria-hidden="true">
            {ICONOS_TEMPORADA[temporada.clave]}
          </span>
          {temporada.nombre}
        </div>

        <h1 className="mf-home-titulo">Descubre conciertos y festivales en México</h1>
        <p className="mf-home-subtitulo">{temporada.mensaje}</p>
        <Link to="/mapa" className="mf-home-cta">
          Explorar mapa de eventos
        </Link>
      </div>

      <CarruselTemporada nombreTemporada={temporada.nombre} />

      <div className="mf-home-cards">
        {[
          { titulo: 'Festivales', desc: 'Los eventos más grandes del país' },
          { titulo: 'Conciertos', desc: 'Bandas y artistas en vivo' },
          { titulo: 'Eventos Independientes', desc: 'Descubre artistas emergentes' },
        ].map((card) => (
          <div key={card.titulo} className="mf-home-card">
            <h3>{card.titulo}</h3>
            <p>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Home

// Footer.jsx
import { Link } from 'react-router-dom';
import { FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import './Footer.css';

function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="mf-footer">
      <div className="mf-footer-contenido">
        <div className="mf-footer-columna mf-footer-marca">
          <div className="mf-footer-logo">
            <span className="mf-footer-logo-mapa">Mapa</span>
            <span className="mf-footer-logo-fest">Fest</span>
          </div>
          <p className="mf-footer-descripcion">
            Descubre eventos culturales e independientes cerca de ti.
          </p>
        </div>

        <div className="mf-footer-columna">
          <h3 className="mf-footer-titulo">Navegación</h3>
          <ul className="mf-footer-lista">
            <li>
              <Link to="/">Inicio</Link>
            </li>
            <li>
              <Link to="/registrar-evento">Registrar Evento</Link>
            </li>
            <li>
              <Link to="/contacto">Contacto</Link>
            </li>
          </ul>
        </div>

        <div className="mf-footer-columna">
          <h3 className="mf-footer-titulo">Legal</h3>
          <ul className="mf-footer-lista">
            <li>
              <Link to="/privacidad">Privacidad</Link>
            </li>
            <li>
              <Link to="/terminos">Términos</Link>
            </li>
          </ul>
        </div>

        <div className="mf-footer-columna">
          <h3 className="mf-footer-titulo">Síguenos</h3>
          <div className="mf-footer-redes">
            <a href="#" title="Próximamente" aria-label="Instagram (próximamente)">
              <FaInstagram />
            </a>
            <a href="#" title="Próximamente" aria-label="TikTok (próximamente)">
              <FaTiktok />
            </a>
            <a href="#" title="Próximamente" aria-label="X (próximamente)">
              <FaXTwitter />
            </a>
          </div>
        </div>
      </div>

      <div className="mf-footer-barra">
        <p>&copy; {anioActual} MapaFest. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
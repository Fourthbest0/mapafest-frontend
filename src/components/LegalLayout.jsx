// LegalLayout.jsx
import { Link, useLocation } from 'react-router-dom';
import './Legal.css';

const PAGINAS_LEGALES = [
  { path: '/terminos', label: 'Términos y Condiciones' },
  { path: '/privacidad', label: 'Aviso de Privacidad' },
];

/**
 * Layout compartido para páginas legales, con sidebar de navegación
 * estilo Twitch: lista todas las páginas legales y, debajo de la
 * página activa, muestra un sub-índice con sus secciones internas.
 *
 * @param {string} titulo - Título H1 de la página (ej. "Términos y Condiciones")
 * @param {string} actualizacion - Texto de última actualización
 * @param {{href: string, label: string}[]} [indice] - Secciones internas de esta página
 * @param {React.ReactNode} children - Contenido (las <section id="..."> de la página)
 */
function LegalLayout({ titulo, actualizacion, indice, children }) {
  const location = useLocation();

  return (
    <div className="mf-legal-layout">
      <aside className="mf-legal-sidebar">
        <span className="mf-legal-sidebar-titulo">Legal</span>

        <nav aria-label="Navegación legal">
          <ul>
            {PAGINAS_LEGALES.map((pagina) => {
              const activa = location.pathname === pagina.path;
              return (
                <li key={pagina.path}>
                  <Link to={pagina.path} className={activa ? 'mf-legal-activo' : ''}>
                    {pagina.label}
                  </Link>

                  {activa && indice && indice.length > 0 && (
                    <ul className="mf-legal-sidebar-sub">
                      {indice.map((item) => (
                        <li key={item.href}>
                          <a href={item.href}>{item.label}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <Link to="/" className="mf-legal-volver">
          ← Volver al inicio
        </Link>
      </aside>

      <main className="mf-legal-contenido">
        <h1>{titulo}</h1>
        <p className="mf-legal-actualizacion">{actualizacion}</p>
        {children}
      </main>
    </div>
  );
}

export default LegalLayout;

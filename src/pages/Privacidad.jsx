// Privacidad.jsx
import { Link } from 'react-router-dom';
import LegalLayout from '../components/LegalLayout';

const INDICE = [
  { href: '#introduccion', label: '1. Introducción' },
  { href: '#informacion', label: '2. Información que recopilamos' },
  { href: '#uso', label: '3. Uso de tu información' },
  { href: '#cookies', label: '4. Cookies' },
  { href: '#arco', label: '5. Derechos ARCO' },
  { href: '#seguridad', label: '6. Seguridad' },
  { href: '#cambios', label: '7. Cambios a esta política' },
  { href: '#contacto', label: '8. Contacto' },
];

function Privacidad() {
  return (
    <LegalLayout
      titulo="Política de Privacidad"
      actualizacion="Última actualización: julio 2026"
      indice={INDICE}
    >
      <section id="introduccion" className="mf-legal-seccion">
        <h2>1. Introducción</h2>
        <p>
          En MapaFest respetamos tu privacidad y nos comprometemos a proteger los datos
          personales que nos compartes al usar la plataforma. Este documento explica qué
          información recopilamos, cómo la usamos y qué derechos tienes sobre ella, conforme
          a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares
          (LFPDPPP).
        </p>
      </section>

      <section id="informacion" className="mf-legal-seccion">
        <h2>2. Información que recopilamos</h2>
        <ul>
          <li>Datos de registro: nombre, correo electrónico y contraseña (almacenada de forma cifrada).</li>
          <li>Datos de uso: eventos que registras, favoritos y reseñas que publicas.</li>
          <li>Datos técnicos: dirección IP, tipo de navegador y cookies de sesión necesarias para mantener tu inicio de sesión.</li>
        </ul>
      </section>

      <section id="uso" className="mf-legal-seccion">
        <h2>3. Uso de tu información</h2>
        <p>Usamos tus datos únicamente para:</p>
        <ul>
          <li>Crear y administrar tu cuenta.</li>
          <li>Mostrar los eventos que registras una vez aprobados por un administrador.</li>
          <li>Enviarte notificaciones relacionadas con tu cuenta o tus eventos, cuando aplique.</li>
          <li>Mejorar la seguridad y el funcionamiento de la plataforma.</li>
        </ul>
        <p>No vendemos ni compartimos tu información personal con terceros con fines publicitarios.</p>
      </section>

      <section id="cookies" className="mf-legal-seccion">
        <h2>4. Cookies</h2>
        <p>
          Utilizamos cookies estrictamente necesarias para mantener tu sesión iniciada. No
          utilizamos cookies de rastreo publicitario de terceros.
        </p>
      </section>

      <section id="arco" className="mf-legal-seccion">
        <h2>5. Derechos ARCO</h2>
        <p>
          Tienes derecho a Acceder, Rectificar, Cancelar u Oponerte (derechos ARCO) al
          tratamiento de tus datos personales. Para ejercer estos derechos, contáctanos a
          través de nuestra{' '}
          <Link to="/contacto">página de contacto</Link>.
        </p>
      </section>

      <section id="seguridad" className="mf-legal-seccion">
        <h2>6. Seguridad</h2>
        <p>
          Implementamos medidas técnicas razonables (como el cifrado de contraseñas y
          validación de datos) para proteger tu información contra accesos no autorizados.
        </p>
      </section>

      <section id="cambios" className="mf-legal-seccion">
        <h2>7. Cambios a esta política</h2>
        <p>
          Podemos actualizar esta política ocasionalmente. Si hay cambios importantes, lo
          indicaremos en esta misma página con la fecha de actualización correspondiente.
        </p>
      </section>

      <section id="contacto" className="mf-legal-seccion">
        <h2>8. Contacto</h2>
        <p>
          Si tienes dudas sobre esta política, escríbenos desde la{' '}
          <Link to="/contacto">página de contacto</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}

export default Privacidad;
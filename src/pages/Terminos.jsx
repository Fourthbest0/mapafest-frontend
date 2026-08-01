// Terminos.jsx
import { Link } from 'react-router-dom';
import LegalLayout from '../components/LegalLayout';

const INDICE = [
  { href: '#aceptacion', label: '1. Aceptación de los términos' },
  { href: '#descripcion', label: '2. Descripción del servicio' },
  { href: '#cuentas', label: '3. Cuentas de usuario' },
  { href: '#eventos', label: '4. Eventos publicados por usuarios' },
  { href: '#conducta', label: '5. Conducta del usuario' },
  { href: '#propiedad', label: '6. Propiedad intelectual' },
  { href: '#responsabilidad', label: '7. Limitación de responsabilidad' },
  { href: '#cambios', label: '8. Cambios a estos términos' },
  { href: '#ley', label: '9. Ley aplicable' },
  { href: '#contacto', label: '10. Contacto' },
];

function Terminos() {
  return (
    <LegalLayout
      titulo="Términos y Condiciones"
      actualizacion="Última actualización: julio 2026"
      indice={INDICE}
    >
      <section id="aceptacion" className="mf-legal-seccion">
        <h2>1. Aceptación de los términos</h2>
        <p>
          Al crear una cuenta o usar MapaFest, aceptas estos Términos y Condiciones. Si no
          estás de acuerdo, te pedimos no utilizar la plataforma.
        </p>
      </section>

      <section id="descripcion" className="mf-legal-seccion">
        <h2>2. Descripción del servicio</h2>
        <p>
          MapaFest es una plataforma que permite a los usuarios descubrir y registrar eventos
          culturales e independientes en un mapa interactivo, tanto gratuitos como de paga.
        </p>
      </section>

      <section id="cuentas" className="mf-legal-seccion">
        <h2>3. Cuentas de usuario</h2>
        <ul>
          <li>Eres responsable de mantener la confidencialidad de tu contraseña.</li>
          <li>La información que proporciones al registrarte debe ser verídica.</li>
          <li>Nos reservamos el derecho de suspender cuentas que violen estos términos.</li>
        </ul>
      </section>

      <section id="eventos" className="mf-legal-seccion">
        <h2>4. Eventos publicados por usuarios</h2>
        <p>
          Los eventos registrados por usuarios pasan por un estado de <strong>pendiente</strong>{' '}
          hasta ser revisados y aprobados por un administrador. MapaFest no garantiza la
          veracidad, calidad o realización de los eventos publicados por terceros; cada
          organizador es responsable de la información y del cumplimiento de su evento,
          incluyendo la venta de boletos en eventos de paga.
        </p>
      </section>

      <section id="conducta" className="mf-legal-seccion">
        <h2>5. Conducta del usuario</h2>
        <p>Al usar MapaFest, te comprometes a no:</p>
        <ul>
          <li>Publicar eventos falsos, fraudulentos o engañosos.</li>
          <li>Usar la plataforma para fines ilegales o no autorizados.</li>
          <li>Intentar vulnerar la seguridad o el funcionamiento del sitio.</li>
        </ul>
      </section>

      <section id="propiedad" className="mf-legal-seccion">
        <h2>6. Propiedad intelectual</h2>
        <p>
          El nombre, logotipo y diseño de MapaFest son propiedad de sus desarrolladores. El
          contenido que publiques (descripciones, imágenes de eventos, reseñas) sigue siendo
          tuyo, pero nos otorgas licencia para mostrarlo dentro de la plataforma.
        </p>
      </section>

      <section id="responsabilidad" className="mf-legal-seccion">
        <h2>7. Limitación de responsabilidad</h2>
        <p>
          MapaFest actúa únicamente como intermediario para mostrar información de eventos.
          No somos responsables por cancelaciones, cambios, disputas de compra de boletos o
          cualquier daño derivado de la asistencia a un evento listado en la plataforma.
        </p>
      </section>

      <section id="cambios" className="mf-legal-seccion">
        <h2>8. Cambios a estos términos</h2>
        <p>
          Podemos actualizar estos términos en cualquier momento. El uso continuo de la
          plataforma después de una actualización implica la aceptación de los nuevos
          términos.
        </p>
      </section>

      <section id="ley" className="mf-legal-seccion">
        <h2>9. Ley aplicable</h2>
        <p>
          Estos términos se rigen por las leyes aplicables en los Estados Unidos Mexicanos.
        </p>
      </section>

      <section id="contacto" className="mf-legal-seccion">
        <h2>10. Contacto</h2>
        <p>
          Para dudas sobre estos términos, contáctanos desde la{' '}
          <Link to="/contacto">página de contacto</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}

export default Terminos;
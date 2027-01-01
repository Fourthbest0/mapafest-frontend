import { useState, useEffect } from 'react';
import { obtenerTodosLosEventos } from '../services/eventosService';
import './CarruselTemporada.css';

const MESES_POR_TEMPORADA = {
  invierno: [11, 0, 1],
  primavera: [2, 3, 4],
  verano: [5, 6, 7],
  otono: [8, 9, 10],
};

function obtenerTemporadaClave() {
  const mes = new Date().getMonth();
  if (mes === 11 || mes === 0 || mes === 1) return 'invierno';
  if (mes >= 2 && mes <= 4) return 'primavera';
  if (mes >= 5 && mes <= 7) return 'verano';
  return 'otono';
}

const MAX_TARJETAS = 8;

// Prioriza eventos futuros dentro del rango de meses de la temporada
// actual; si no hay suficientes, rellena con los más próximos en fecha
// (sin repetir), para que el carrusel nunca salga vacío.
function seleccionarDestacados(eventos) {
  const mesesValidos = MESES_POR_TEMPORADA[obtenerTemporadaClave()];
  const ahora = new Date();

  const futuros = eventos.filter((e) => e.fecha_inicio && new Date(e.fecha_inicio) >= ahora);

  const deTemporada = futuros
    .filter((e) => mesesValidos.includes(new Date(e.fecha_inicio).getMonth()))
    .sort((a, b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio));

  if (deTemporada.length >= MAX_TARJETAS) return deTemporada.slice(0, MAX_TARJETAS);

  const yaIncluidos = new Set(deTemporada.map((e) => e.key || e.id || e.ticketmaster_id));
  const relleno = futuros
    .filter((e) => !yaIncluidos.has(e.key || e.id || e.ticketmaster_id))
    .sort((a, b) => new Date(a.fecha_inicio) - new Date(b.fecha_inicio));

  return [...deTemporada, ...relleno].slice(0, MAX_TARJETAS);
}

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

// nombreTemporada llega como prop desde Home.jsx (misma fuente que el
// badge del hero), así el título de esta sección y el badge de arriba
// siempre dicen lo mismo — una sola fuente de verdad, no dos cálculos
// de temporada por separado que podrían desincronizarse.
function CarruselTemporada({ nombreTemporada = 'Destacados de Temporada' }) {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerTodosLosEventos()
      .then((datos) => setEventos(seleccionarDestacados(datos)))
      .catch((err) => console.error('Error al cargar destacados:', err))
      .finally(() => setCargando(false));
  }, []);

  if (cargando || eventos.length === 0) return null;

  return (
    <section className="mf-carrusel">
      <h2 className="mf-carrusel-titulo">Destacados de {nombreTemporada}</h2>
      <div className="mf-carrusel-track">
        {eventos.map((evento) => {
          const key = evento.key || evento.id || evento.ticketmaster_id;
          const esGratuito = evento.categoria === 'gratuito';
          const link = evento.fuente === 'ticketmaster' ? evento.url_ticketmaster : null;

          const contenido = (
            <>
              <div className="mf-carrusel-card-foto">
                {evento.imagen_url && (
                  <img
                    src={evento.imagen_url}
                    alt=""
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
              </div>
              <div className="mf-carrusel-card-info">
                <span
                  className="mf-carrusel-card-tag"
                  style={{ color: esGratuito ? 'var(--mf-cian)' : 'var(--mf-magenta)' }}
                >
                  {esGratuito ? 'Gratuito' : 'De paga'}
                </span>
                <strong className="mf-carrusel-card-nombre">{evento.nombre}</strong>
                <span className="mf-carrusel-card-lugar">{evento.venue_nombre || evento.ciudad || ''}</span>
                {evento.fecha_inicio && (
                  <span className="mf-carrusel-card-fecha">{formatearFecha(evento.fecha_inicio)}</span>
                )}
              </div>
            </>
          );

          return link ? (
            <a key={key} href={link} target="_blank" rel="noopener noreferrer" className="mf-carrusel-card">
              {contenido}
            </a>
          ) : (
            <div key={key} className="mf-carrusel-card">{contenido}</div>
          );
        })}
      </div>
    </section>
  );
}

export default CarruselTemporada;

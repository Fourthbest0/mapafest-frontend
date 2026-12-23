// Perfil.jsx
import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { obtenerMisFavoritos, quitarFavorito } from '../services/favoritosService';
import { obtenerMisResenas, eliminarResena } from '../services/resenasService';
import { obtenerMisEventos, eliminarEvento } from '../services/eventosService';
import { generarCodigoReloj } from '../services/relojService';
import './Perfil.css';

function formatearFecha(fechaISO) {
  if (!fechaISO) return '';
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function Perfil() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tabActivo =
    tabParam === 'resenas' ? 'resenas' : tabParam === 'eventos' ? 'eventos' : 'favoritos';

  const [favoritos, setFavoritos] = useState([]);
  const [resenas, setResenas] = useState([]);
  const [misEventos, setMisEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [confirmacion, setConfirmacion] = useState(null); // { mensaje, accion }
  const [avisoError, setAvisoError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [codigoReloj, setCodigoReloj] = useState('');
  const [errorReloj, setErrorReloj] = useState('');
  const [generandoCodigo, setGenerandoCodigo] = useState(false);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [misFavoritos, misResenas, eventosPropios] = await Promise.all([
        obtenerMisFavoritos(token),
        obtenerMisResenas(token),
        obtenerMisEventos(token),
      ]);
      setFavoritos(misFavoritos);
      setResenas(misResenas);
      setMisEventos(eventosPropios);
    } catch (err) {
      setError(err.message || 'No se pudo cargar tu perfil.');
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const cambiarTab = (tab) => {
    setSearchParams(tab === 'favoritos' ? {} : { tab });
  };

  const pedirConfirmacion = (mensaje, accion) => {
    setAvisoError('');
    setConfirmacion({ mensaje, accion });
  };

  const ejecutarConfirmacion = async () => {
    if (!confirmacion) return;
    setProcesando(true);
    try {
      await confirmacion.accion();
      setConfirmacion(null);
    } catch (err) {
      setAvisoError(err.message || 'No se pudo completar la acción.');
      setConfirmacion(null);
    } finally {
      setProcesando(false);
    }
  };

  const handleQuitarFavorito = (evento_id) => {
    pedirConfirmacion('¿Quitar este evento de tus favoritos?', async () => {
      await quitarFavorito(evento_id, token);
      setFavoritos((prev) => prev.filter((f) => f.id !== evento_id));
    });
  };

  const handleEliminarResena = (id) => {
    pedirConfirmacion('¿Eliminar esta reseña? Esta acción no se puede deshacer.', async () => {
      await eliminarResena(id, token);
      setResenas((prev) => prev.filter((r) => r.id !== id));
    });
  };

  const handleEditarEvento = (evento) => {
    navigate(`/editar-evento/${evento.id}`, { state: { evento } });
  };

  const handleVincularReloj = async () => {
    setGenerandoCodigo(true);
    setErrorReloj('');
    try {
      const { codigo } = await generarCodigoReloj(token);
      setCodigoReloj(codigo);
    } catch (err) {
      setCodigoReloj('');
      setErrorReloj(err.message || 'No se pudo generar el código.');
    } finally {
      setGenerandoCodigo(false);
    }
  };

  const handleEliminarEvento = (id, nombre) => {
    pedirConfirmacion(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`, async () => {
      await eliminarEvento(id, token);
      setMisEventos((prev) => prev.filter((e) => e.id !== id));
    });
  };

  return (
    <div className="mf-perfil-contenedor">
      <h1>Mi Perfil</h1>
      <p className="mf-perfil-subtitulo">Tus eventos favoritos y reseñas en un solo lugar.</p>

      <div style={{ marginBottom: '2rem' }}>
        <button className="mf-btn mf-btn-secundario" onClick={handleVincularReloj} disabled={generandoCodigo}>
          {generandoCodigo ? 'Generando...' : 'Vincular reloj'}
        </button>
        {codigoReloj && (
          <p>
            Escribe este código en tu reloj:{' '}
            <strong style={{ fontSize: '1.5rem', letterSpacing: '0.2em' }}>{codigoReloj}</strong>
            <br />
            Vence en 5 minutos y solo sirve una vez.
          </p>
        )}
        {errorReloj && <p className="mf-perfil-error">{errorReloj}</p>}
      </div>

      {avisoError && (
        <p
          className="mf-perfil-estado mf-perfil-error"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}
        >
          <span>{avisoError}</span>
          <button className="mf-btn mf-btn-secundario" onClick={() => setAvisoError('')}>
            Cerrar
          </button>
        </p>
      )}

      <div className="mf-perfil-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tabActivo === 'favoritos'}
          className={tabActivo === 'favoritos' ? 'mf-perfil-tab-activo' : ''}
          onClick={() => cambiarTab('favoritos')}
        >
          Favoritos {!cargando && <span className="mf-perfil-contador">{favoritos.length}</span>}
        </button>
        <button
          role="tab"
          aria-selected={tabActivo === 'resenas'}
          className={tabActivo === 'resenas' ? 'mf-perfil-tab-activo' : ''}
          onClick={() => cambiarTab('resenas')}
        >
          Reseñas {!cargando && <span className="mf-perfil-contador">{resenas.length}</span>}
        </button>
        <button
          role="tab"
          aria-selected={tabActivo === 'eventos'}
          className={tabActivo === 'eventos' ? 'mf-perfil-tab-activo' : ''}
          onClick={() => cambiarTab('eventos')}
        >
          Mis Eventos {!cargando && <span className="mf-perfil-contador">{misEventos.length}</span>}
        </button>
      </div>

      {cargando && <p className="mf-perfil-estado">Cargando tu perfil...</p>}
      {error && <p className="mf-perfil-estado mf-perfil-error">{error}</p>}

      {!cargando && !error && tabActivo === 'favoritos' && (
        <div className="mf-perfil-lista">
          {favoritos.length === 0 ? (
            <div className="mf-perfil-vacio">
              <p>Aún no tienes eventos favoritos.</p>
              <Link to="/mapa" className="mf-btn mf-btn-primario">
                Explorar eventos
              </Link>
            </div>
          ) : (
            favoritos.map((evento) => (
              <div key={evento.id} className="mf-perfil-tarjeta">
                <div className="mf-perfil-tarjeta-info">
                  <div className="mf-perfil-tarjeta-encabezado">
                    <h3>{evento.nombre}</h3>
                    <span
                      className={`mf-perfil-badge ${
                        evento.categoria === 'pagado' ? 'mf-perfil-badge-pagado' : 'mf-perfil-badge-gratuito'
                      }`}
                    >
                      {evento.categoria === 'pagado' ? 'Pagado' : 'Gratuito'}
                    </span>
                  </div>
                  <p className="mf-perfil-fecha">{formatearFecha(evento.fecha_inicio)}</p>
                  {evento.descripcion && <p className="mf-perfil-descripcion">{evento.descripcion}</p>}
                </div>
                <button
                  className="mf-btn mf-btn-secundario"
                  onClick={() => handleQuitarFavorito(evento.id)}
                >
                  Quitar
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {!cargando && !error && tabActivo === 'resenas' && (
        <div className="mf-perfil-lista">
          {resenas.length === 0 ? (
            <div className="mf-perfil-vacio">
              <p>Aún no has escrito ninguna reseña.</p>
              <Link to="/mapa" className="mf-btn mf-btn-primario">
                Explorar eventos
              </Link>
            </div>
          ) : (
            resenas.map((resena) => (
              <div key={resena.id} className="mf-perfil-tarjeta">
                <div className="mf-perfil-tarjeta-info">
                  <div className="mf-perfil-tarjeta-encabezado">
                    <h3>{resena.evento_nombre}</h3>
                    <span className="mf-perfil-estrellas">
                      {'★'.repeat(resena.calificacion)}
                      {'☆'.repeat(5 - resena.calificacion)}
                    </span>
                  </div>
                  <p className="mf-perfil-fecha">{formatearFecha(resena.creado_en)}</p>
                  {resena.comentario && <p className="mf-perfil-descripcion">{resena.comentario}</p>}
                </div>
                <button
                  className="mf-btn mf-btn-secundario"
                  onClick={() => handleEliminarResena(resena.id)}
                >
                  Eliminar
                </button>
              </div>
            ))
          )}
        </div>
      )}
      {!cargando && !error && tabActivo === 'eventos' && (
        <div className="mf-perfil-lista">
          {misEventos.length === 0 ? (
            <div className="mf-perfil-vacio">
              <p>Aún no has registrado ningún evento.</p>
              <Link to="/registrar-evento" className="mf-btn mf-btn-primario">
                Registrar evento
              </Link>
            </div>
          ) : (
            misEventos.map((evento) => (
              <div key={evento.id} className="mf-perfil-tarjeta">
                <div className="mf-perfil-tarjeta-info">
                  <div className="mf-perfil-tarjeta-encabezado">
                    <h3>{evento.nombre}</h3>
                    <span
                      className="mf-perfil-badge"
                      style={{
                        backgroundColor:
                          evento.estado === 'aprobado'
                            ? '#22c55e'
                            : evento.estado === 'rechazado'
                            ? '#ef4444'
                            : '#eab308',
                        color: '#0a0a0a',
                      }}
                    >
                      {evento.estado === 'pendiente' && 'En revisión'}
                      {evento.estado === 'aprobado' && 'Aprobado'}
                      {evento.estado === 'rechazado' && 'Rechazado'}
                    </span>
                  </div>
                  <p className="mf-perfil-fecha">{formatearFecha(evento.fecha_inicio)}</p>
                  {evento.descripcion && <p className="mf-perfil-descripcion">{evento.descripcion}</p>}
                  {evento.estado === 'rechazado' && evento.motivo_rechazo && (
                    <p className="mf-perfil-descripcion" style={{ color: '#ef4444' }}>
                      <strong>Motivo del rechazo:</strong> {evento.motivo_rechazo}
                    </p>
                  )}
                </div>
                <div className="mf-perfil-tarjeta-acciones" style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <button
                    className="mf-btn mf-btn-secundario"
                    onClick={() => handleEditarEvento(evento)}
                  >
                    Editar
                  </button>
                  <button
                    className="mf-btn mf-btn-secundario"
                    onClick={() => handleEliminarEvento(evento.id, evento.nombre)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      {confirmacion && (
        <div
          onClick={() => !procesando && setConfirmacion(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            style={{
              background: '#14121F',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '10px',
              padding: '1.5rem',
              maxWidth: '400px',
              width: '90%',
            }}
          >
            <p style={{ marginBottom: '1.25rem' }}>{confirmacion.mensaje}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                className="mf-btn mf-btn-secundario"
                onClick={() => setConfirmacion(null)}
                disabled={procesando}
              >
                Cancelar
              </button>
              <button
                className="mf-btn mf-btn-primario"
                onClick={ejecutarConfirmacion}
                disabled={procesando}
              >
                {procesando ? 'Procesando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Perfil;

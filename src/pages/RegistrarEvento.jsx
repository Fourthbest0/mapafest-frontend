// RegistrarEvento.jsx
import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import { apiFetch } from '../services/api';
import { editarEvento } from '../services/eventosService';
import { useAuth } from '../context/AuthContext';
import './RegistrarEvento.css';

const CENTRO_MEXICO = { lat: 23.6345, lng: -102.5528 };
const MAP_CONTAINER_STYLE = { width: '100%', height: '350px', borderRadius: '8px' };
const LIBRERIAS_MAPA = ['places'];

const FORM_INICIAL = {
  nombre: '',
  descripcion: '',
  categoria: 'gratuito', // 'gratuito' | 'pagado'
  fecha_inicio: '',
  fecha_fin: '',
  imagen_url: '',
  link_compra: '',
  latitud: '',
  longitud: '',
};

// El input datetime-local necesita "YYYY-MM-DDTHH:mm" en hora local,
// pero el backend regresa un ISO string (con zona). Convertimos usando
// los getters locales de Date, igual que en obtenerTemporada().
function aDatetimeLocal(fechaISO) {
  if (!fechaISO) return '';
  const d = new Date(fechaISO);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Arma el form inicial a partir de un evento ya existente (modo edición).
function formDesdeEvento(evento) {
  return {
    nombre: evento.nombre || '',
    descripcion: evento.descripcion || '',
    categoria: evento.categoria || 'gratuito',
    fecha_inicio: aDatetimeLocal(evento.fecha_inicio),
    fecha_fin: aDatetimeLocal(evento.fecha_fin),
    imagen_url: evento.imagen_url || '',
    link_compra: evento.link_compra || '',
    latitud: evento.latitud != null ? String(evento.latitud) : '',
    longitud: evento.longitud != null ? String(evento.longitud) : '',
  };
}

function RegistrarEvento() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { id } = useParams();
  const location = useLocation();

  // El evento a editar viaja por state desde Perfil (tab "Mis Eventos"),
  // así no necesitamos un GET /eventos/:id nuevo en el backend.
  const eventoEditar = location.state?.evento;
  const esEdicion = Boolean(id);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: LIBRERIAS_MAPA,
  });

  const [form, setForm] = useState(() =>
    esEdicion && eventoEditar ? formDesdeEvento(eventoEditar) : FORM_INICIAL
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);

  // Buscador de lugares con Places (API nueva): el elemento web
  // <gmp-place-autocomplete> se monta en este div cuando Maps cargó.
  const buscadorRef = useRef(null);
  const mapaRef = useRef(null);

  // Al elegir un lugar en el autocompletado se llenan latitud/longitud
  // y el marcador se mueve solo (deriva de form.latitud/longitud) y el
  // mapa se acerca. Si Places no está habilitada en Google Cloud, el
  // importLibrary truena y queda el respaldo: clic en el mapa o
  // captura manual de coordenadas.
  useEffect(() => {
    if (!isLoaded || !buscadorRef.current) return;
    let cancelado = false;
    let elemento = null;

    google.maps.importLibrary('places')
      .then((places) => {
        if (cancelado || !buscadorRef.current) return;
        elemento = new places.PlaceAutocompleteElement();
        elemento.includedRegionCodes = ['mx']; // solo resultados en México
        elemento.placeholder = 'Buscar lugar (ej. Auditorio, C3…)';
        elemento.addEventListener('gmp-select', async ({ placePrediction }) => {
          try {
            const place = placePrediction.toPlace();
            await place.fetchFields({ fields: ['location'] });
            const loc = place.location;
            if (!loc) return;
            setForm((prev) => ({
              ...prev,
              latitud: loc.lat().toFixed(6),
              longitud: loc.lng().toFixed(6),
            }));
            mapaRef.current?.panTo({ lat: loc.lat(), lng: loc.lng() });
            mapaRef.current?.setZoom(15);
          } catch (err) {
            console.error('No se pudo leer la ubicación del lugar:', err);
          }
        });
        buscadorRef.current.appendChild(elemento);
      })
      .catch((err) => {
        console.error('Places no disponible, se usa el mapa manual:', err);
      });

    return () => {
      cancelado = true;
      elemento?.remove();
    };
  }, [isLoaded]);

  // Si entraron directo a /editar-evento/:id (refresh, link pegado, etc.)
  // sin pasar por Perfil, no tenemos los datos del evento en state.
  if (esEdicion && !eventoEditar) {
    return (
      <div className="registrar-evento-contenedor">
        <div className="registrar-evento-exito">
          <h2>No encontramos el evento a editar</h2>
          <p>Volvé a tu perfil y entrá a "Editar" desde ahí.</p>
          <Link to="/perfil?tab=eventos" className="mf-btn mf-btn-primario">
            Ir a Mi Perfil
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleMapClick = useCallback((e) => {
    setForm((prev) => ({
      ...prev,
      latitud: e.latLng.lat().toFixed(6),
      longitud: e.latLng.lng().toFixed(6),
    }));
  }, []);

  const marcadorPosicion =
    form.latitud && form.longitud
      ? { lat: parseFloat(form.latitud), lng: parseFloat(form.longitud) }
      : null;

  const validar = () => {
    if (!form.nombre.trim()) return 'El nombre del evento es obligatorio.';
    if (!form.fecha_inicio) return 'La fecha de inicio es obligatoria.';
    if (!form.latitud || !form.longitud) return 'Marca la ubicación en el mapa o captúrala manualmente.';

    const lat = parseFloat(form.latitud);
    const lng = parseFloat(form.longitud);
    if (isNaN(lat) || lat < -90 || lat > 90) return 'Latitud fuera de rango.';
    if (isNaN(lng) || lng < -180 || lng > 180) return 'Longitud fuera de rango.';

    if (form.fecha_fin && form.fecha_fin < form.fecha_inicio) {
      return 'La fecha de fin no puede ser antes que la fecha de inicio.';
    }

    if (form.categoria === 'pagado' && !form.link_compra.trim()) {
      return 'Los eventos de paga necesitan un link de compra de boletos.';
    }

    return null;
  };

  const handleLimpiar = () => {
    setForm(FORM_INICIAL);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const errorValidacion = validar();
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    const datosEvento = {
      nombre: form.nombre,
      descripcion: form.descripcion || null,
      // datetime-local no lleva zona: new Date() lo interpreta como hora
      // local del usuario y toISOString() lo manda en UTC, que es lo que
      // el backend espera. Antes se mandaba "YYYY-MM-DDTHH:mm" crudo y el
      // servidor lo tomaba como UTC → todo se guardaba 6 h antes.
      fecha_inicio: new Date(form.fecha_inicio).toISOString(),
      fecha_fin: form.fecha_fin ? new Date(form.fecha_fin).toISOString() : null,
      latitud: parseFloat(form.latitud),
      longitud: parseFloat(form.longitud),
      categoria: form.categoria,
      imagen_url: form.imagen_url || null,
      link_compra: form.categoria === 'pagado' ? form.link_compra : null,
    };

    setEnviando(true);
    try {
      if (esEdicion) {
        await editarEvento(id, datosEvento, token);
      } else {
        await apiFetch('/eventos', { method: 'POST', token, body: datosEvento });
      }
      setExito(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  if (exito) {
    return (
      <div className="registrar-evento-contenedor">
        <div className="registrar-evento-exito">
          <h2>{esEdicion ? '¡Listo! Tu evento fue actualizado.' : '¡Listo! Tu evento fue enviado.'}</h2>
          {esEdicion ? (
            <p>Los cambios ya se guardaron.</p>
          ) : (
            <p>
              Quedó en estado <strong>pendiente</strong>. Un administrador lo va a revisar antes
              de que aparezca en el mapa.
            </p>
          )}
          <button
            onClick={() => navigate(esEdicion ? '/perfil?tab=eventos' : '/')}
            className="mf-btn mf-btn-primario"
          >
            {esEdicion ? 'Volver a Mi Perfil' : 'Volver al inicio'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="registrar-evento-contenedor">
      <h1>{esEdicion ? 'Editar Evento' : 'Registrar Evento'}</h1>
      <p className="registrar-evento-subtitulo">
        {esEdicion
          ? 'Actualiza los datos de tu evento.'
          : 'Comparte tu evento gratuito o independiente con la comunidad de MapaFest.'}
      </p>

      <form onSubmit={handleSubmit} className="registrar-evento-form">
        <label>
          Nombre del evento *
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            maxLength={255}
          />
        </label>

        <label>
          Descripción
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            rows={4}
            maxLength={2000}
          />
        </label>

        <label>
          Categoría
          <select name="categoria" value={form.categoria} onChange={handleChange}>
            <option value="gratuito">Gratuito</option>
            <option value="pagado">Pagado</option>
          </select>
        </label>

        {form.categoria === 'pagado' && (
          <label>
            Link de compra de boletos *
            <input
              type="url"
              name="link_compra"
              value={form.link_compra}
              onChange={handleChange}
              placeholder="https://boletia.com/..."
            />
          </label>
        )}

        <div className="registrar-evento-fila">
          <label>
            Fecha de inicio *
            <input
              type="datetime-local"
              name="fecha_inicio"
              value={form.fecha_inicio}
              onChange={handleChange}
            />
          </label>

          <label>
            Fecha de fin (opcional)
            <input
              type="datetime-local"
              name="fecha_fin"
              value={form.fecha_fin}
              onChange={handleChange}
            />
          </label>
        </div>

        <label>
          Imagen (URL, opcional)
          <input
            type="url"
            name="imagen_url"
            value={form.imagen_url}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>

        <div className="registrar-evento-mapa-wrapper">
          <p className="registrar-evento-mapa-label">
            Busca el lugar o da clic en el mapa (también puedes capturar las coordenadas a mano)
          </p>
          <div ref={buscadorRef} className="registrar-evento-buscar" />
          {isLoaded ? (
            <GoogleMap
              mapContainerStyle={MAP_CONTAINER_STYLE}
              center={marcadorPosicion || CENTRO_MEXICO}
              zoom={marcadorPosicion ? 14 : 5}
              onClick={handleMapClick}
              onLoad={(map) => { mapaRef.current = map; }}
            >
              {marcadorPosicion && <Marker position={marcadorPosicion} />}
            </GoogleMap>
          ) : (
            <p>Cargando mapa...</p>
          )}
        </div>

        <div className="registrar-evento-fila">
          <label>
            Latitud *
            <input
              type="text"
              name="latitud"
              value={form.latitud}
              onChange={handleChange}
              placeholder="20.588793"
            />
          </label>

          <label>
            Longitud *
            <input
              type="text"
              name="longitud"
              value={form.longitud}
              onChange={handleChange}
              placeholder="-100.389888"
            />
          </label>
        </div>

        {error && <p className="registrar-evento-error">{error}</p>}

        <div className="registrar-evento-acciones">
          <button
            type="button"
            className="mf-btn mf-btn-secundario"
            onClick={() => navigate(-1)}
            disabled={enviando}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="mf-btn mf-btn-secundario"
            onClick={handleLimpiar}
            disabled={enviando}
          >
            Limpiar
          </button>
          <button type="submit" className="mf-btn mf-btn-primario" disabled={enviando}>
            {enviando ? 'Guardando...' : esEdicion ? 'Guardar Cambios' : 'Registrar Evento'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RegistrarEvento;
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import { obtenerTodosLosEventos, obtenerGenerosDisponibles } from '../services/eventosService';
import { obtenerMisFavoritos, agregarFavorito, quitarFavorito } from '../services/favoritosService';
import { obtenerResenasEvento, crearResena } from '../services/resenasService';
import { useAuth } from '../context/AuthContext';
import './MapaEventos.css';

const containerStyle = {
  width: '100%',
  height: '500px'
};

const center = {
  lat: 23.6345,
  lng: -102.5528
};

// Cuadro que envuelve México (con margen extra) para que el mapa no te
// deje pasear por USA/Centroamérica ni hacer zoom out al mundo.
const LIMITES_MEXICO = {
  north: 38.0,
  south: 10.0,
  west: -123.0,
  east: -80.0,
};

// Nivel de zoom al que nos acercamos cuando el usuario clickea un venue,
// y al que regresamos cuando cierra el panel.
const ZOOM_ACERCADO = 13;
const ZOOM_INICIAL = 5;

// Estilo oscuro custom para que el mapa combine con la paleta de marca
// (Noche/magenta/cian) en vez del gris genérico default de Google.
const ESTILO_MAPA = [
  { elementType: 'geometry', stylers: [{ color: '#1b1830' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#14121F' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#a8a3b8' }] },
  {
    featureType: 'administrative.country',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#3d3856' }],
  },
  {
    featureType: 'administrative.province',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#2b273f' }],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#211d38' }],
  },
  {
    featureType: 'poi',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#2b273f' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#736f87' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#3d3856' }],
  },
  {
    featureType: 'transit',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#100e1c' }],
  },
];

const COLOR_PAGADO = '#FF3D7F';
const COLOR_GRATUITO = '#23D9D9';
const COLOR_ACTIVO = '#FFB238'; // ámbar de marca, para el pin "aquí es"

// Path SVG de un pin tipo gota (viewBox 24x24), con la punta exacta en
// (12, 24) — así el anchor apunta al punto exacto, a diferencia del
// círculo genérico que solo "flota" cerca de la coordenada.
const PIN_PATH =
  'M12 0C7.31 0 3.5 3.81 3.5 8.5c0 6.2 8.5 15.5 8.5 15.5s8.5-9.3 8.5-15.5C20.5 3.81 16.69 0 12 0zm0 11.5a3 3 0 110-6 3 3 0 010 6z';

// Redondeamos coordenadas para agrupar eventos del mismo venue aunque
// vengan con ligeras diferencias de precisión decimal entre fuentes.
function claveUbicacion(evento) {
  const lat = Number(evento.latitud).toFixed(4);
  const lng = Number(evento.longitud).toFixed(4);
  return `${lat},${lng}`;
}

// Links de búsqueda directa a cada plataforma. No usan ninguna API,
// nomás arman la URL de búsqueda con el nombre del evento/artista —
// el usuario decide en qué plataforma escuchar y lo mandamos para allá.
// El color/icono es una referencia visual genérica de cada plataforma,
// no el logo real (para no meternos en temas de marca registrada).
const PLATAFORMAS_MUSICA = [
  { nombre: 'Spotify', color: '#1DB954' },
  { nombre: 'YouTube Music', color: '#FF5C4D' },
  { nombre: 'Apple Music', color: '#FA57C1' },
];

function armarLinksMusica(nombreEvento) {
  const query = encodeURIComponent(nombreEvento);
  return {
    Spotify: `https://open.spotify.com/search/${query}`,
    'YouTube Music': `https://music.youtube.com/search?q=${query}`,
    'Apple Music': `https://music.apple.com/mx/search?term=${query}`,
  };
}

// Icono genérico de nota musical, reutilizado en los 3 cuadros — solo
// cambia el color de fondo por plataforma. Antes usaba un triángulo de
// "play" que además se parecía de más al logo real de YouTube sobre
// fondo rojo; con una nota genérica evitamos esa asociación.
function IconoMusica() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"
        fill="#ffffff"
      />
    </svg>
  );
}

function MapaEventos() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });

  const { token, estaAutenticado, tienePermiso } = useAuth();

  // Referencia a la instancia real del mapa de Google, para poder
  // hacerle panTo/setZoom de forma imperativa cuando el usuario
  // clickea un venue (o cierra el panel).
  const mapaRef = useRef(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const [eventos, setEventos] = useState([]);
  // ids (locales) de los eventos que el usuario ya tiene en favoritos
  const [misFavoritos, setMisFavoritos] = useState(new Set());
  const [resenas, setResenas] = useState([]);
  const [cargandoResenas, setCargandoResenas] = useState(false);
  const [nuevaCalificacion, setNuevaCalificacion] = useState(5);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [enviandoResena, setEnviandoResena] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  // Derivado directo de la URL, no useState propio: así no hay forma de
  // que se desincronice cuando la URL cambia sin que el componente
  // remonte (ej. el dropdown del Navbar te manda de /mapa a /mapa con
  // otro query param — misma ruta, React Router no vuelve a montar).
  const CATEGORIAS_VALIDAS = ['pagado', 'gratuito'];
  const categoriaUrl = searchParams.get('categoria');
  const filtroCategoria = CATEGORIAS_VALIDAS.includes(categoriaUrl) ? categoriaUrl : 'todos';
  const [generoInput, setGeneroInput] = useState('');
  const [filtroGenero, setFiltroGenero] = useState('');
  const [generosDisponibles, setGenerosDisponibles] = useState([]);

  // marcadorActivo = clave de ubicación del grupo que está abierto en el panel
  const [marcadorActivo, setMarcadorActivo] = useState(null);
  // eventoSeleccionado = key del evento específico cuya ficha se muestra
  // (null = mostrar la lista, si el grupo tiene más de un evento)
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  // Ubicación del usuario para "Cerca de mí": {lat, lng} o null, y el
  // mensaje si el navegador negó el permiso o falló la lectura.
  const [miUbicacion, setMiUbicacion] = useState(null);
  const [errorUbicacion, setErrorUbicacion] = useState(null);
  // Los eventos pasados se ocultan por defecto; este toggle los muestra.
  const [mostrarPasados, setMostrarPasados] = useState(false);

  useEffect(() => {
    obtenerGenerosDisponibles()
      .then(setGenerosDisponibles)
      .catch((err) => console.error('Error al cargar géneros:', err));
  }, []);

  // Traemos los favoritos del usuario al iniciar sesión (o al cerrarla,
  // para limpiar el set y que no queden corazones llenos de otra cuenta)
  useEffect(() => {
    if (!estaAutenticado) {
      setMisFavoritos(new Set());
      return;
    }
    obtenerMisFavoritos(token)
      .then((favoritos) => setMisFavoritos(new Set(favoritos.map((f) => f.id))))
      .catch((err) => console.error('Error al cargar favoritos:', err));
  }, [estaAutenticado, token]);

  // silencioso = true no muestra "Cargando..." ni limpia el error:
  // lo usan el polling y la recarga al volver a la pestaña, que no
  // deben hacer parpadear la pantalla cada minuto.
  const cargarEventos = useCallback(async (silencioso = false) => {
    if (!silencioso) {
      setCargando(true);
      setError(null);
    }
    try {
      const categoria = filtroCategoria === 'todos' ? undefined : filtroCategoria;
      const genero = filtroGenero.trim() === '' ? undefined : filtroGenero.trim();
      const datos = await obtenerTodosLosEventos(categoria, genero);
      setEventos(datos);
    } catch (err) {
      console.error('Error al cargar eventos:', err);
      if (!silencioso) {
        setError('No se pudieron cargar los eventos. Intenta de nuevo más tarde.');
      }
    } finally {
      if (!silencioso) setCargando(false);
    }
  }, [filtroCategoria, filtroGenero]);

  useEffect(() => {
    cargarEventos();
  }, [cargarEventos]);

  // Polling cada 60 s, solo con la pestaña visible. El rate limit global
  // (300 req / 15 min) lo tolera de sobra.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') cargarEventos(true);
    }, 60000);
    return () => clearInterval(id);
  }, [cargarEventos]);

  // Al volver a la pestaña (el usuario regresa a la app), refresca.
  useEffect(() => {
    function alVolver() {
      if (document.visibilityState === 'visible') cargarEventos(true);
    }
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, [cargarEventos]);

  // Eventos visibles en el mapa: por defecto se quitan los que ya
  // pasaron (fecha_fin, o fecha_inicio si no hay fin; sin fecha se
  // quedan porque no se puede saber). "Mostrar pasados" los devuelve.
  const eventosVisibles = useMemo(() => {
    if (mostrarPasados) return eventos;
    const ahora = new Date();
    return eventos.filter((e) => {
      const fin = e.fecha_fin || e.fecha_inicio;
      return !fin || new Date(fin) > ahora;
    });
  }, [eventos, mostrarPasados]);

  // Agrupamos eventos por ubicación exacta (venue). Cada grupo se pinta
  // como un solo marcador, sin importar cuántos eventos tenga adentro.
  const grupos = useMemo(() => {
    const mapa = new Map();
    for (const evento of eventosVisibles) {
      const clave = claveUbicacion(evento);
      if (!mapa.has(clave)) {
        mapa.set(clave, {
          clave,
          latitud: evento.latitud,
          longitud: evento.longitud,
          eventos: [],
        });
      }
      mapa.get(clave).eventos.push(evento);
    }
    return Array.from(mapa.values());
  }, [eventosVisibles]);

  const grupoActivo = grupos.find((g) => g.clave === marcadorActivo) || null;
  const eventoActivo = grupoActivo
    ? grupoActivo.eventos.find((e) => e.key === eventoSeleccionado) || null
    : null;

  // Reseñas y favoritos solo aplican a eventos locales: los de Ticketmaster
  // no viven en la tabla `eventos` (llegan en vivo desde su Discovery API),
  // así que no tienen un id local válido contra el cual apuntar la FK.
  const esLocal = eventoActivo?.fuente === 'local';

  // OJO: este useEffect (y todos los hooks) deben ir ANTES de cualquier
  // return condicional (el de !isLoaded de abajo). Si no, el orden de
  // hooks cambia entre renders y React truena ("Rendered more hooks
  // than during the previous render").
  useEffect(() => {
    if (!eventoActivo || !esLocal) {
      setResenas([]);
      return;
    }
    setCargandoResenas(true);
    obtenerResenasEvento(eventoActivo.id)
      .then(setResenas)
      .catch((err) => console.error('Error al cargar reseñas:', err))
      .finally(() => setCargandoResenas(false));
  }, [eventoActivo?.id, esLocal]);

  if (!navigator.onLine) return <p>Sin conexión. El mapa necesita internet.</p>;
  if (!isLoaded) return <p>Cargando mapa...</p>;

  // Al clickear un venue: abrimos el panel Y acercamos el mapa a ese
  // punto, como hace Google Maps cuando seleccionas un lugar.
  function abrirGrupo(grupo) {
    if (grupo.clave === marcadorActivo) {
      cerrarPanel();
      return;
    }
    setMarcadorActivo(grupo.clave);
    setEventoSeleccionado(grupo.eventos.length === 1 ? grupo.eventos[0].key : null);
    mapaRef.current?.panTo({ lat: Number(grupo.latitud), lng: Number(grupo.longitud) });
    mapaRef.current?.setZoom(ZOOM_ACERCADO);
  }

  // Cerrar el panel regresa el mapa a la vista general de México.
  function cerrarPanel() {
    setMarcadorActivo(null);
    setEventoSeleccionado(null);
    mapaRef.current?.panTo(center);
    mapaRef.current?.setZoom(ZOOM_INICIAL);
  }

  async function alternarFavorito(evento) {
    if (!estaAutenticado) {
      alert('Inicia sesión para guardar eventos en favoritos.');
      return;
    }
    const yaEsFavorito = misFavoritos.has(evento.id);
    try {
      if (yaEsFavorito) {
        await quitarFavorito(evento.id, token);
        setMisFavoritos((prev) => {
          const copia = new Set(prev);
          copia.delete(evento.id);
          return copia;
        });
      } else {
        await agregarFavorito(evento.id, token);
        setMisFavoritos((prev) => new Set(prev).add(evento.id));
      }
    } catch (err) {
      console.error('Error al actualizar favorito:', err);
      alert(err.message || 'No se pudo actualizar tu favorito.');
    }
  }

  async function enviarResena(evento) {
    if (!estaAutenticado) {
      alert('Inicia sesión para dejar una reseña.');
      return;
    }
    setEnviandoResena(true);
    try {
      await crearResena(
        { evento_id: evento.id, calificacion: nuevaCalificacion, comentario: nuevoComentario.trim() || null },
        token
      );
      const actualizadas = await obtenerResenasEvento(evento.id);
      setResenas(actualizadas);
      setNuevoComentario('');
      setNuevaCalificacion(5);
    } catch (err) {
      console.error('Error al enviar reseña:', err);
      alert(err.message || 'No se pudo enviar tu reseña.');
    } finally {
      setEnviandoResena(false);
    }
  }

  // "Cerca de mí": pide la ubicación al navegador, centra el mapa ahí
  // y pinta un marcador propio. Si niegan el permiso o falla, se muestra
  // el motivo en pantalla en vez de fallar en silencio.
  function irACercaDeMi() {
    if (!navigator.geolocation) {
      setErrorUbicacion('Tu navegador no soporta geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const coords = {
          lat: posicion.coords.latitude,
          lng: posicion.coords.longitude,
        };
        setMiUbicacion(coords);
        setErrorUbicacion(null);
        mapaRef.current?.panTo(coords);
        mapaRef.current?.setZoom(14);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setErrorUbicacion('Permiso de ubicación denegado. Actívalo en el navegador para ver eventos cerca de ti.');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setErrorUbicacion('No se pudo obtener tu ubicación. Revisa que el GPS esté encendido.');
        } else {
          setErrorUbicacion('No se pudo obtener tu ubicación. Intenta de nuevo.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  function aplicarFiltroGenero() {
    setFiltroGenero(generoInput.trim());
  }

  // Cambia el filtro de categoría Y actualiza la URL, para que el
  // dropdown del Navbar y los botones de acá adentro queden sincronizados
  // en ambos sentidos (deep-linking real, no solo un empujón de una vía).
  function cambiarCategoria(valor) {
    const params = new URLSearchParams(searchParams);
    if (valor === 'todos') {
      params.delete('categoria');
    } else {
      params.set('categoria', valor);
    }
    setSearchParams(params, { replace: true });
  }

  function limpiarFiltroGenero() {
    setGeneroInput('');
    setFiltroGenero('');
  }

  const linksMusica = eventoActivo ? armarLinksMusica(eventoActivo.nombre) : null;

  return (
    <div>
      <div className="mapafest-filtros">
        {[
          { valor: 'todos', etiqueta: 'Todos' },
          { valor: 'pagado', etiqueta: 'De paga' },
          { valor: 'gratuito', etiqueta: 'Gratuitos' },
        ].map((opcion) => (
          <button
            key={opcion.valor}
            onClick={() => cambiarCategoria(opcion.valor)}
            className={`mapafest-filtro-btn ${filtroCategoria === opcion.valor ? 'activo' : ''}`}
          >
            {opcion.etiqueta}
          </button>
        ))}
        <button onClick={irACercaDeMi} className="mapafest-filtro-btn">
          Cerca de mí
        </button>
        <button
          onClick={() => setMostrarPasados((v) => !v)}
          className={`mapafest-filtro-btn ${mostrarPasados ? 'activo' : ''}`}
        >
          Mostrar pasados
        </button>
        <button onClick={() => cargarEventos()} className="mapafest-filtro-btn">
          Actualizar
        </button>
      </div>

      <div className="mapafest-filtro-genero">
        <input
          type="text"
          list="mapafest-generos-datalist"
          placeholder="Género (solo Ticketmaster)"
          value={generoInput}
          onChange={(e) => setGeneroInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && aplicarFiltroGenero()}
          className="mapafest-genero-input"
        />
        <datalist id="mapafest-generos-datalist">
          {generosDisponibles.map((genero) => (
            <option key={genero} value={genero} />
          ))}
        </datalist>
        <button onClick={aplicarFiltroGenero} className="mapafest-filtro-btn">
          Buscar
        </button>
        {filtroGenero && (
          <button onClick={limpiarFiltroGenero} className="mapafest-filtro-btn">
            Limpiar ({filtroGenero})
          </button>
        )}
      </div>

      {error && <p className="mapafest-error">{error}</p>}
      {errorUbicacion && <p className="mapafest-error">{errorUbicacion}</p>}
      {cargando && <p className="mapafest-cargando">Cargando eventos...</p>}

      {/* Layout tipo Google Maps: mapa a la izquierda, panel fijo a la
          derecha que aparece cuando seleccionas un venue. El panel ya
          no vive DENTRO del mapa (como el InfoWindow antes), así que
          no hay riesgo de que se corte contra los bordes. */}
      <div className="mapafest-layout">
        <div className="mapafest-mapa-wrapper">
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={ZOOM_INICIAL}
            onLoad={(map) => { mapaRef.current = map; }}
            onClick={cerrarPanel}
            options={{
              styles: ESTILO_MAPA,
              disableDefaultUI: false,
              restriction: {
                latLngBounds: LIMITES_MEXICO,
                strictBounds: false,
              },
              minZoom: 4,
              streetViewControl: false,
            }}
          >
            {grupos.map((grupo) => {
              // si algún evento del grupo es gratuito, coloreamos con cian,
              // priorizando visualmente que sí hay opciones gratis en ese venue
              const tieneGratuito = grupo.eventos.some((e) => e.categoria === 'gratuito');
              const esElActivo = marcadorActivo === grupo.clave;
              const hayUnoSeleccionado = marcadorActivo !== null;

              // El marcador activo se convierte en un pin ámbar (forma de
              // gota, con la punta exacta sobre la coordenada) para que
              // quede clarísimo "aquí es" — los demás se atenúan un poco
              // mientras tanto, para que no compitan visualmente.
              const icono = esElActivo
                ? {
                    path: PIN_PATH,
                    scale: 1.6,
                    fillColor: COLOR_ACTIVO,
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 1.5,
                    anchor: new window.google.maps.Point(12, 24),
                  }
                : {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: tieneGratuito ? COLOR_GRATUITO : COLOR_PAGADO,
                    fillOpacity: hayUnoSeleccionado ? 0.35 : 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                  };

              return (
                <Marker
                  key={grupo.clave}
                  position={{ lat: Number(grupo.latitud), lng: Number(grupo.longitud) }}
                  onClick={() => abrirGrupo(grupo)}
                  label={
                    !esElActivo && grupo.eventos.length > 1
                      ? {
                          text: String(grupo.eventos.length),
                          color: '#ffffff',
                          fontSize: '11px',
                          fontWeight: '700',
                        }
                      : undefined
                  }
                  icon={icono}
                />
              );
            })}

            {/* Pin azul "tú estás aquí" cuando el usuario pidió "Cerca de mí" */}
            {miUbicacion && (
              <Marker
                position={miUbicacion}
                title="Tú estás aquí"
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: '#4285F4',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                }}
              />
            )}
          </GoogleMap>
        </div>

        {grupoActivo && (
          <aside className="mapafest-panel">
            <button
              className="mapafest-panel-cerrar"
              onClick={cerrarPanel}
              aria-label="Cerrar panel"
            >
              ✕
            </button>

            {!eventoActivo && (
              <div className="mapafest-panel-lista">
                <strong className="mapafest-lista-titulo">
                  {grupoActivo.eventos[0].venue_nombre || grupoActivo.eventos[0].ciudad || 'Eventos en este punto'}
                </strong>
                <div className="mapafest-ticket-divider" />
                {grupoActivo.eventos.map((evento) => (
                  <button
                    key={evento.key}
                    className="mapafest-lista-item"
                    onClick={() => setEventoSeleccionado(evento.key)}
                  >
                    <span className="mapafest-lista-item-nombre">{evento.nombre}</span>
                    {evento.fecha_inicio && (
                      <span className="mapafest-lista-item-fecha">
                        {new Date(evento.fecha_inicio).toLocaleDateString('es-MX', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {eventoActivo && (
              <div className="mapafest-panel-detalle">
                {eventoActivo.imagen_url && (
                  <div className="mapafest-panel-foto">
                    <img
                      src={eventoActivo.imagen_url}
                      alt=""
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  </div>
                )}

                <div
                  className={`mapafest-panel-info ${
                    !eventoActivo.imagen_url ? 'mapafest-panel-info--sin-foto' : ''
                  }`}
                >
                  {grupoActivo.eventos.length > 1 && (
                    <button
                      className="mapafest-ticket-regresar"
                      onClick={() => setEventoSeleccionado(null)}
                    >
                      ← Ver todas las fechas
                    </button>
                  )}

                  <div className="mapafest-ticket-header">
                    <strong className="mapafest-ticket-titulo">{eventoActivo.nombre}</strong>
                    {esLocal && (
                      <button
                        className={`mapafest-favorito-btn ${misFavoritos.has(eventoActivo.id) ? 'activo' : ''}`}
                        onClick={() => alternarFavorito(eventoActivo)}
                        aria-label={misFavoritos.has(eventoActivo.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                        title={misFavoritos.has(eventoActivo.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                      >
                        {misFavoritos.has(eventoActivo.id) ? '★' : '☆'}
                      </button>
                    )}
                  </div>
                  <span className="mapafest-ticket-venue">
                    {eventoActivo.venue_nombre || eventoActivo.ciudad || ''}
                  </span>

                  <div className="mapafest-ticket-divider" />

                  {eventoActivo.fecha_inicio && (
                    <span className="mapafest-ticket-fecha">
                      {new Date(eventoActivo.fecha_inicio).toLocaleDateString('es-MX', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}

                  {eventoActivo.fuente === 'ticketmaster' && eventoActivo.url_ticketmaster && (
                    <a
                      href={eventoActivo.url_ticketmaster}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mapafest-ticket-link"
                    >
                      Ver boletos en Ticketmaster →
                    </a>
                  )}

                  <div className="mapafest-ticket-divider" />
                  <span className="mapafest-musica-titulo">Escuchar</span>
                  <div className="mapafest-musica-grid">
                    {PLATAFORMAS_MUSICA.map((plataforma) => (
                      <a
                        key={plataforma.nombre}
                        href={linksMusica[plataforma.nombre]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mapafest-musica-card"
                        style={{ backgroundColor: plataforma.color }}
                      >
                        <IconoMusica />
                        <span>{plataforma.nombre}</span>
                      </a>
                    ))}
                  </div>

                  {esLocal && (
                    <div className="mapafest-resenas">
                      <div className="mapafest-ticket-divider" />
                      <strong className="mapafest-resenas-titulo">Reseñas</strong>

                      {cargandoResenas && <p className="mapafest-resenas-cargando">Cargando...</p>}
                      {!cargandoResenas && resenas.length === 0 && (
                        <p className="mapafest-resenas-vacio">Aún no hay reseñas.</p>
                      )}
                      <ul className="mapafest-resenas-lista">
                        {resenas.map((r) => (
                          <li key={r.id} className="mapafest-resena-item">
                            <span className="mapafest-resena-estrellas">{'★'.repeat(r.calificacion)}{'☆'.repeat(5 - r.calificacion)}</span>
                            <span className="mapafest-resena-usuario">{r.usuario}</span>
                            {r.comentario && <p className="mapafest-resena-comentario">{r.comentario}</p>}
                          </li>
                        ))}
                      </ul>

                      {estaAutenticado && tienePermiso('crear_resena') && (
                        <div className="mapafest-resena-form">
                          <select
                            value={nuevaCalificacion}
                            onChange={(e) => setNuevaCalificacion(Number(e.target.value))}
                            className="mapafest-resena-select"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>{'★'.repeat(n)}</option>
                            ))}
                          </select>
                          <textarea
                            placeholder="Cuéntanos qué te pareció (opcional)"
                            value={nuevoComentario}
                            onChange={(e) => setNuevoComentario(e.target.value)}
                            className="mapafest-resena-textarea"
                          />
                          <button
                            onClick={() => enviarResena(eventoActivo)}
                            disabled={enviandoResena}
                            className="mapafest-resena-submit-btn"
                          >
                            {enviandoResena ? 'Enviando...' : 'Dejar reseña'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default MapaEventos;
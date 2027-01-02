import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import {
  obtenerEventosPorEstado,
  aprobarEvento,
  rechazarEvento,
} from "../services/eventosService.js";
import { direccionDeCoordenadas } from "../services/geocoder.js";
import "./PanelEventosAdmin.css";

const TABS = [
  { valor: "pendiente", etiqueta: "Pendientes" },
  { valor: "aprobado", etiqueta: "Aprobados" },
  { valor: "rechazado", etiqueta: "Rechazados" },
];

function formatearFecha(fechaISO) {
  if (!fechaISO) return "Sin fecha";
  return new Date(fechaISO).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatearFechaHora(fechaISO) {
  if (!fechaISO) return "Sin fecha";
  return new Date(fechaISO).toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PanelEventosAdmin() {
  const { token } = useAuth();
  const [tabActiva, setTabActiva] = useState("pendiente");
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [procesandoId, setProcesandoId] = useState(null);
  const [eventoARechazar, setEventoARechazar] = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [eventoDetalle, setEventoDetalle] = useState(null);
  // undefined = resolviendo, null = no se pudo, string = dirección.
  const [direccionDetalle, setDireccionDetalle] = useState(undefined);
  const [eventoAAprobar, setEventoAAprobar] = useState(null);
  const [avisoError, setAvisoError] = useState(null);

  const cargarEventos = useCallback(async (estado) => {
    setCargando(true);
    setError(null);
    try {
      const datos = await obtenerEventosPorEstado(estado, token);
      setEventos(datos);
    } catch (err) {
      console.error("[PanelEventosAdmin] Error al cargar eventos:", err);
      setError("No se pudieron cargar los eventos. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargarEventos(tabActiva);
  }, [tabActiva, cargarEventos]);

  // Al abrir el detalle se resuelve la dirección una sola vez (el
  // servicio la cachea en memoria por coordenada).
  useEffect(() => {
    if (!eventoDetalle?.latitud || !eventoDetalle?.longitud) {
      setDireccionDetalle(null);
      return;
    }
    let vivo = true;
    setDireccionDetalle(undefined);
    direccionDeCoordenadas(eventoDetalle.latitud, eventoDetalle.longitud)
      .then((dir) => { if (vivo) setDireccionDetalle(dir); });
    return () => { vivo = false; };
  }, [eventoDetalle]);

  function abrirModalAprobar(evento) {
    setEventoAAprobar(evento);
    setAvisoError(null);
  }

  function cerrarModalAprobar() {
    setEventoAAprobar(null);
  }

  async function confirmarAprobar() {
    const evento = eventoAAprobar;
    setProcesandoId(evento.id);
    try {
      await aprobarEvento(evento.id, token);
      // Sale de la lista actual (pendiente) al aprobarse
      setEventos((prev) => prev.filter((e) => e.id !== evento.id));
      setEventoDetalle((prev) => (prev?.id === evento.id ? null : prev));
      cerrarModalAprobar();
    } catch (err) {
      console.error("[PanelEventosAdmin] Error al aprobar evento:", err);
      setAvisoError(err.message || "No se pudo aprobar el evento. Intenta de nuevo.");
      cerrarModalAprobar();
    } finally {
      setProcesandoId(null);
    }
  }

  function abrirModalRechazo(evento) {
    setEventoARechazar(evento);
    setMotivoRechazo("");
    setAvisoError(null);
  }

  function cerrarModalRechazo() {
    setEventoARechazar(null);
    setMotivoRechazo("");
  }

  async function confirmarRechazo() {
    if (!motivoRechazo.trim()) {
      setAvisoError("El motivo de rechazo es obligatorio.");
      return;
    }
    setProcesandoId(eventoARechazar.id);
    try {
      await rechazarEvento(eventoARechazar.id, motivoRechazo.trim(), token);
      setEventos((prev) => prev.filter((e) => e.id !== eventoARechazar.id));
      setEventoDetalle((prev) => (prev?.id === eventoARechazar.id ? null : prev));
      cerrarModalRechazo();
    } catch (err) {
      console.error("[PanelEventosAdmin] Error al rechazar evento:", err);
      setAvisoError(err.message || "No se pudo rechazar el evento. Intenta de nuevo.");
    } finally {
      setProcesandoId(null);
    }
  }

  return (
    <div className="panel-eventos-admin">
      <h1 className="panel-eventos-admin__titulo">Eventos</h1>

      {avisoError && (
        <div className="panel-eventos-admin__estado panel-eventos-admin__estado--error">
          {avisoError}{" "}
          <button
            className="panel-eventos-admin__boton panel-eventos-admin__boton--secundario"
            onClick={() => setAvisoError(null)}
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="panel-eventos-admin__tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.valor}
            role="tab"
            aria-selected={tabActiva === tab.valor}
            className={`panel-eventos-admin__tab ${
              tabActiva === tab.valor ? "panel-eventos-admin__tab--activa" : ""
            }`}
            onClick={() => setTabActiva(tab.valor)}
          >
            {tab.etiqueta}
          </button>
        ))}
      </div>

      {cargando && <p className="panel-eventos-admin__estado">Cargando eventos...</p>}
      {error && <p className="panel-eventos-admin__estado panel-eventos-admin__estado--error">{error}</p>}
      {!cargando && !error && eventos.length === 0 && (
        <p className="panel-eventos-admin__estado">No hay eventos en esta categoría.</p>
      )}

      <div className="panel-eventos-admin__lista">
        {eventos.map((evento) => (
          <article
            key={evento.id}
            className="panel-eventos-admin__card panel-eventos-admin__card--clickeable"
            onClick={() => setEventoDetalle(evento)}
          >
            {evento.imagen_url && (
              <img
                src={evento.imagen_url}
                alt={evento.nombre}
                className="panel-eventos-admin__imagen"
              />
            )}
            <div className="panel-eventos-admin__info">
              <h2 className="panel-eventos-admin__nombre">{evento.nombre}</h2>
              <p className="panel-eventos-admin__meta">
                {formatearFecha(evento.fecha_inicio)} · {evento.categoria}
              </p>
              {evento.organizador_nombre && (
                <p className="panel-eventos-admin__meta">
                  Organiza: {evento.organizador_nombre}
                </p>
              )}
              {evento.descripcion && (
                <p className="panel-eventos-admin__descripcion">{evento.descripcion}</p>
              )}
              {evento.link_compra && (
                <a
                  href={evento.link_compra}
                  target="_blank"
                  rel="noreferrer"
                  className="panel-eventos-admin__link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Link de compra
                </a>
              )}
              {evento.estado === "rechazado" && evento.motivo_rechazo && (
                <p className="panel-eventos-admin__motivo">
                  <strong>Motivo:</strong> {evento.motivo_rechazo}
                </p>
              )}
            </div>

            {tabActiva === "pendiente" && (
              <div className="panel-eventos-admin__acciones">
                <button
                  className="panel-eventos-admin__boton panel-eventos-admin__boton--aprobar"
                  onClick={(e) => {
                    e.stopPropagation();
                    abrirModalAprobar(evento);
                  }}
                  disabled={procesandoId === evento.id}
                >
                  Aprobar
                </button>
                <button
                  className="panel-eventos-admin__boton panel-eventos-admin__boton--rechazar"
                  onClick={(e) => {
                    e.stopPropagation();
                    abrirModalRechazo(evento);
                  }}
                  disabled={procesandoId === evento.id}
                >
                  Rechazar
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {eventoDetalle && !eventoARechazar && (
        <div className="panel-eventos-admin__overlay" onClick={() => setEventoDetalle(null)}>
          <div
            className="panel-eventos-admin__modal panel-eventos-admin__modal--detalle"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {eventoDetalle.imagen_url && (
              <img
                src={eventoDetalle.imagen_url}
                alt={eventoDetalle.nombre}
                className="panel-eventos-admin__detalle-imagen"
              />
            )}

            <h3>{eventoDetalle.nombre}</h3>

            <dl className="panel-eventos-admin__detalle-lista">
              <dt>Categoría</dt>
              <dd style={{ textTransform: "capitalize" }}>{eventoDetalle.categoria}</dd>

              <dt>Inicia</dt>
              <dd>{formatearFechaHora(eventoDetalle.fecha_inicio)}</dd>

              {eventoDetalle.fecha_fin && (
                <>
                  <dt>Termina</dt>
                  <dd>{formatearFechaHora(eventoDetalle.fecha_fin)}</dd>
                </>
              )}

              <dt>Ubicación</dt>
              <dd>
                {direccionDetalle === undefined
                  ? "Buscando…"
                  : (direccionDetalle ?? "Ubicación no disponible")}{" "}
                <a
                  href={`https://www.google.com/maps?q=${eventoDetalle.latitud},${eventoDetalle.longitud}`}
                  target="_blank"
                  rel="noreferrer"
                  className="panel-eventos-admin__link"
                >
                  Ver en Google Maps
                </a>
              </dd>

              <dt>Organiza</dt>
              <dd>
                {eventoDetalle.organizador_nombre
                  ? `${eventoDetalle.organizador_nombre} (${eventoDetalle.organizador_email})`
                  : "Usuario eliminado o sin datos"}
              </dd>

              {eventoDetalle.link_compra && (
                <>
                  <dt>Boletos</dt>
                  <dd>
                    <a
                      href={eventoDetalle.link_compra}
                      target="_blank"
                      rel="noreferrer"
                      className="panel-eventos-admin__link"
                    >
                      {eventoDetalle.link_compra}
                    </a>
                  </dd>
                </>
              )}

              <dt>Enviado</dt>
              <dd>{formatearFechaHora(eventoDetalle.creado_en)}</dd>

              {eventoDetalle.estado === "rechazado" && eventoDetalle.motivo_rechazo && (
                <>
                  <dt>Motivo de rechazo</dt>
                  <dd>{eventoDetalle.motivo_rechazo}</dd>
                </>
              )}
            </dl>

            {eventoDetalle.descripcion && (
              <>
                <h4>Descripción</h4>
                <p className="panel-eventos-admin__descripcion">{eventoDetalle.descripcion}</p>
              </>
            )}

            <div className="panel-eventos-admin__modal-acciones">
              <button
                className="panel-eventos-admin__boton panel-eventos-admin__boton--secundario"
                onClick={() => setEventoDetalle(null)}
              >
                Cerrar
              </button>
              {eventoDetalle.estado === "pendiente" && (
                <>
                  <button
                    className="panel-eventos-admin__boton panel-eventos-admin__boton--rechazar"
                    onClick={() => abrirModalRechazo(eventoDetalle)}
                    disabled={procesandoId === eventoDetalle.id}
                  >
                    Rechazar
                  </button>
                  <button
                    className="panel-eventos-admin__boton panel-eventos-admin__boton--aprobar"
                    onClick={() => abrirModalAprobar(eventoDetalle)}
                    disabled={procesandoId === eventoDetalle.id}
                  >
                    Aprobar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {eventoARechazar && (
        <div className="panel-eventos-admin__overlay" onClick={cerrarModalRechazo}>
          <div
            className="panel-eventos-admin__modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3>Rechazar "{eventoARechazar.nombre}"</h3>
            <p>Explicá brevemente por qué se rechaza. El organizador podrá verlo.</p>
            <textarea
              className="panel-eventos-admin__textarea"
              value={motivoRechazo}
              onChange={(e) => setMotivoRechazo(e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Ej. La ubicación no corresponde con la dirección indicada."
              autoFocus
            />
            <div className="panel-eventos-admin__modal-acciones">
              <button
                className="panel-eventos-admin__boton panel-eventos-admin__boton--secundario"
                onClick={cerrarModalRechazo}
              >
                Cancelar
              </button>
              <button
                className="panel-eventos-admin__boton panel-eventos-admin__boton--rechazar"
                onClick={confirmarRechazo}
                disabled={procesandoId === eventoARechazar.id}
              >
                Confirmar rechazo
              </button>
            </div>
          </div>
        </div>
      )}
      {eventoAAprobar && (
        <div className="panel-eventos-admin__overlay" onClick={cerrarModalAprobar}>
          <div
            className="panel-eventos-admin__modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3>Aprobar "{eventoAAprobar.nombre}"</h3>
            <p>Se publicará en el mapa y quedará visible para todos.</p>
            <div className="panel-eventos-admin__modal-acciones">
              <button
                className="panel-eventos-admin__boton panel-eventos-admin__boton--secundario"
                onClick={cerrarModalAprobar}
              >
                Cancelar
              </button>
              <button
                className="panel-eventos-admin__boton panel-eventos-admin__boton--aprobar"
                onClick={confirmarAprobar}
                disabled={procesandoId === eventoAAprobar.id}
              >
                Confirmar aprobación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

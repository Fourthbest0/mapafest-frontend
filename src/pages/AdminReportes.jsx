import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { obtenerReportes } from "../services/reportesService";
import "./AdminReportes.css";

// Lista los reportes de eventos que los usuarios mandan desde la app
// móvil (se guardan en Firestore y el backend los expone en /api/reportes).
export default function AdminReportes() {
  const { token } = useAuth();
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setReportes(await obtenerReportes(token));
    } catch (err) {
      setError(err.message || "No se pudieron cargar los reportes.");
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function fechaLegible(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="admin-reportes">
      <h1 className="admin-reportes__titulo">Reportes</h1>

      <div className="admin-reportes__barra">
        <button
          className="admin-reportes__boton"
          onClick={cargar}
          disabled={cargando}
        >
          {cargando ? "Cargando..." : "Actualizar"}
        </button>
      </div>

      {error && <p className="admin-reportes__estado admin-reportes__estado--error">{error}</p>}
      {cargando && reportes.length === 0 && (
        <p className="admin-reportes__estado">Cargando reportes...</p>
      )}
      {!cargando && !error && reportes.length === 0 && (
        <p className="admin-reportes__estado">No hay reportes.</p>
      )}

      <div className="admin-reportes__lista">
        {reportes.map((r) => (
          <article key={r.id} className="admin-reportes__card">
            <h2 className="admin-reportes__evento">{r.evento_nombre || "(sin nombre)"}</h2>
            <p className="admin-reportes__motivo">{r.motivo}</p>
            {r.comentario && <p className="admin-reportes__comentario">{r.comentario}</p>}
            <p className="admin-reportes__fecha">{fechaLegible(r.creado_en)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

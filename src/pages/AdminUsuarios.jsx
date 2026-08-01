import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import {
  obtenerUsuarios,
  obtenerRoles,
  cambiarRolUsuario,
  cambiarEstadoUsuario,
} from "../services/usuariosService";

function formatearFecha(fechaISO) {
  if (!fechaISO) return "";
  return new Date(fechaISO).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminUsuarios() {
  // OJO: asumo que useAuth() expone un objeto "usuario" con al menos
  // { id }, igual que expone "token". Si en tu AuthContext se llama
  // distinto, avisame y ajusto esta línea.
  const { token, usuario } = useAuth();

  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [buscar, setBuscar] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [avisoError, setAvisoError] = useState("");
  const [procesandoId, setProcesandoId] = useState(null);
  const [confirmacion, setConfirmacion] = useState(null); // { mensaje, accion }

  const cargarUsuarios = useCallback(
    async (textoBusqueda) => {
      setCargando(true);
      setError("");
      try {
        const [listaUsuarios, listaRoles] = await Promise.all([
          obtenerUsuarios(textoBusqueda, token),
          roles.length === 0 ? obtenerRoles(token) : Promise.resolve(roles),
        ]);
        setUsuarios(listaUsuarios);
        if (roles.length === 0) setRoles(listaRoles);
      } catch (err) {
        setError(err.message || "No se pudo cargar la lista de usuarios.");
      } finally {
        setCargando(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token]
  );

  // Carga inicial
  useEffect(() => {
    cargarUsuarios("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce simple: espera 400ms después de que el usuario deja de teclear
  // antes de disparar la búsqueda, para no pegarle al backend en cada letra.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      cargarUsuarios(buscar);
    }, 400);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buscar]);

  const pedirConfirmacion = (mensaje, accion) => {
    setAvisoError("");
    setConfirmacion({ mensaje, accion });
  };

  const ejecutarConfirmacion = async () => {
    if (!confirmacion) return;
    try {
      await confirmacion.accion();
      setConfirmacion(null);
    } catch (err) {
      setAvisoError(err.message || "No se pudo completar la acción.");
      setConfirmacion(null);
    }
  };

  const handleCambiarRol = (usuarioFila, nuevoRolId) => {
    const nuevoRol = roles.find((r) => r.id === Number(nuevoRolId));
    pedirConfirmacion(
      `¿Cambiar el rol de "${usuarioFila.nombre}" a "${nuevoRol?.nombre}"?`,
      async () => {
        setProcesandoId(usuarioFila.id);
        try {
          const actualizado = await cambiarRolUsuario(usuarioFila.id, Number(nuevoRolId), token);
          setUsuarios((prev) =>
            prev.map((u) => (u.id === usuarioFila.id ? { ...u, ...actualizado } : u))
          );
        } finally {
          setProcesandoId(null);
        }
      }
    );
  };

  const handleToggleActivo = (usuarioFila) => {
    const nuevoValor = !usuarioFila.activo;
    const mensaje = nuevoValor
      ? `¿Reactivar a "${usuarioFila.nombre}"?`
      : `¿Desactivar a "${usuarioFila.nombre}"? No podrá iniciar sesión hasta que lo reactives.`;

    pedirConfirmacion(mensaje, async () => {
      setProcesandoId(usuarioFila.id);
      try {
        const actualizado = await cambiarEstadoUsuario(usuarioFila.id, nuevoValor, token);
        setUsuarios((prev) =>
          prev.map((u) => (u.id === usuarioFila.id ? { ...u, ...actualizado } : u))
        );
      } finally {
        setProcesandoId(null);
      }
    });
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "1000px", margin: "0 auto" }}>
      <h1>Gestión de Usuarios</h1>

      {avisoError && (
        <p
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid #ef4444",
            borderRadius: "8px",
            padding: "0.75rem 1rem",
          }}
        >
          <span>{avisoError}</span>
          <button className="mf-btn mf-btn-secundario" onClick={() => setAvisoError("")}>
            Cerrar
          </button>
        </p>
      )}

      <input
        type="text"
        placeholder="Buscar por nombre o correo..."
        value={buscar}
        onChange={(e) => setBuscar(e.target.value)}
        style={{
          width: "100%",
          padding: "0.6rem 0.9rem",
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.2)",
          background: "transparent",
          color: "inherit",
          marginBottom: "1.25rem",
        }}
      />

      {cargando && <p>Cargando usuarios...</p>}
      {error && <p style={{ color: "#ef4444" }}>{error}</p>}
      {!cargando && !error && usuarios.length === 0 && <p>No se encontraron usuarios.</p>}

      {!cargando && !error && usuarios.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
              <th style={{ padding: "0.6rem" }}>Nombre</th>
              <th style={{ padding: "0.6rem" }}>Correo</th>
              <th style={{ padding: "0.6rem" }}>Rol</th>
              <th style={{ padding: "0.6rem" }}>Registrado</th>
              <th style={{ padding: "0.6rem" }}>Estado</th>
              <th style={{ padding: "0.6rem" }}></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const esUnoMismo = usuario?.id === u.id;
              return (
                <tr key={u.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <td style={{ padding: "0.6rem" }}>
                    {u.nombre} {esUnoMismo && <em style={{ opacity: 0.6 }}>(tú)</em>}
                  </td>
                  <td style={{ padding: "0.6rem" }}>{u.email}</td>
                  <td style={{ padding: "0.6rem" }}>
                    <select
                      value={u.rol_id || ""}
                      disabled={esUnoMismo || procesandoId === u.id}
                      onChange={(e) => handleCambiarRol(u, e.target.value)}
                      title={esUnoMismo ? "No podés cambiar tu propio rol." : undefined}
                    >
                      {roles.map((rol) => (
                        <option key={rol.id} value={rol.id}>
                          {rol.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: "0.6rem" }}>{formatearFecha(u.creado_en)}</td>
                  <td style={{ padding: "0.6rem" }}>
                    <span
                      style={{
                        padding: "0.15rem 0.6rem",
                        borderRadius: "999px",
                        fontSize: "0.85rem",
                        backgroundColor: u.activo ? "#22c55e" : "#6b7280",
                        color: "#0a0a0a",
                      }}
                    >
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td style={{ padding: "0.6rem" }}>
                    <button
                      className="mf-btn mf-btn-secundario"
                      disabled={esUnoMismo || procesandoId === u.id}
                      title={esUnoMismo ? "No podés desactivar tu propia cuenta." : undefined}
                      onClick={() => handleToggleActivo(u)}
                    >
                      {u.activo ? "Desactivar" : "Reactivar"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {confirmacion && (
        <div
          onClick={() => setConfirmacion(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            style={{
              background: "#14121F",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "10px",
              padding: "1.5rem",
              maxWidth: "400px",
              width: "90%",
            }}
          >
            <p style={{ marginBottom: "1.25rem" }}>{confirmacion.mensaje}</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
              <button className="mf-btn mf-btn-secundario" onClick={() => setConfirmacion(null)}>
                Cancelar
              </button>
              <button className="mf-btn mf-btn-primario" onClick={ejecutarConfirmacion}>
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
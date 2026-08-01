import { Link } from "react-router-dom";

export default function NoAutorizado() {
  return (
    <div className="no-autorizado">
      <h2>Acceso denegado</h2>
      <p>Tu cuenta no tiene permiso para ver esta página.</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  );
}

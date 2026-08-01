import MapaEventos from '../components/MapaEventos';
import './Mapa.css';

function Mapa() {
  return (
    <div className="mf-mapa-pagina">
      <h1 className="mf-mapa-titulo">Mapa de Eventos</h1>
      <MapaEventos />
    </div>
  );
}

export default Mapa;
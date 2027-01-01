import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Contacto from './pages/Contacto'
import Mapa from './pages/Mapa';
import Login from './pages/Login'
import Registro from './pages/Registro'
import RegistrarEvento from './pages/RegistrarEvento';
import NoAutorizado from './pages/NoAutorizado'
import RutaProtegida from './components/RutaProtegida'
import Privacidad from './pages/Privacidad'
import Terminos from './pages/Terminos'
import Perfil from './pages/Perfil'   // 👈 nuevo
import Admin from './pages/Admin'
import AdminUsuarios from './pages/AdminUsuarios'
import PanelEventosAdmin from './pages/PanelEventosAdmin'
import AdminReportes from './pages/AdminReportes'


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mapa" element={<Mapa />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/no-autorizado" element={<NoAutorizado />} />
        <Route path="/registrar-evento" element={<RutaProtegida permisoRequerido="crear_evento"><RegistrarEvento /></RutaProtegida>} />
        {/* Reusa el mismo componente en modo edición; el backend valida dueño/permiso, así que aquí solo pedimos login */}
        <Route path="/editar-evento/:id" element={<RutaProtegida><RegistrarEvento /></RutaProtegida>} />
        <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />   {/* 👈 nuevo */}
        {/* Hub: solo pide login, cada tarjeta adentro se filtra por permiso */}
        <Route path="/admin" element={<RutaProtegida><Admin /></RutaProtegida>} />
        <Route
          path="/admin/eventos"
          element={
            <RutaProtegida permisoRequerido="aprobar_eventos">
              <PanelEventosAdmin />
            </RutaProtegida>
          }
        />
        <Route
          path="/admin/usuarios"
          element={
            <RutaProtegida permisoRequerido="gestionar_usuarios">
              <AdminUsuarios />
            </RutaProtegida>
          }
        />
        <Route
          path="/admin/reportes"
          element={
            <RutaProtegida permisoRequerido="aprobar_eventos">
              <AdminReportes />
            </RutaProtegida>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}

export default App
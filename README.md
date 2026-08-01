# Cómo integrar esto a tu MapaFest

## 1. Copia los archivos

Copia las carpetas `context`, `components` (el archivo `RutaProtegida.jsx`, no
reemplaces tu carpeta `components` completa) y `pages` (los 3 archivos nuevos)
y el archivo `services/api.js`, todo dentro de tu `src/` existente. Si ya
tienes carpetas con esos nombres, solo mete los archivos nuevos adentro, no
reemplaces lo que ya tenías.

## 2. Agrega la URL del backend a tu .env del FRONTEND

En el `.env` que ya tienes en `mapafest` (el del `VITE_GOOGLE_MAPS_API_KEY`),
agrégale esta línea:

```
VITE_API_URL=http://localhost:4000/api
```

## 3. Envuelve tu App con el AuthProvider

En tu `main.jsx` (donde tienes el `<BrowserRouter>`), agrega el `AuthProvider`
por fuera de las rutas:

```jsx
import { AuthProvider } from "./context/AuthContext";

<BrowserRouter>
  <AuthProvider>
    <App />
  </AuthProvider>
</BrowserRouter>
```

## 4. Agrega las rutas nuevas en tu App.jsx

Junto a tus rutas de Home, Mapa, Contacto, etc., agrega:

```jsx
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import NoAutorizado from "./pages/NoAutorizado";
import RutaProtegida from "./components/RutaProtegida";

<Routes>
  {/* ...tus rutas actuales (Home, Mapa, Contacto)... */}

  <Route path="/login" element={<Login />} />
  <Route path="/registro" element={<Registro />} />
  <Route path="/no-autorizado" element={<NoAutorizado />} />

  {/* Ejemplo de ruta protegida solo por estar logueado: */}
  <Route
    path="/perfil"
    element={
      <RutaProtegida>
        <MiPerfil />
      </RutaProtegida>
    }
  />

  {/* Ejemplo de ruta protegida por PERMISO (esto es lo que
      demuestra la Parte 3 completa: acceso directo por URL bloqueado) */}
  <Route
    path="/admin"
    element={
      <RutaProtegida permisoRequerido="gestionar_usuarios">
        <PanelAdmin />
      </RutaProtegida>
    }
  />
</Routes>
```

## 5. Muestra el estado de sesión en tu Navbar

En tu `Navbar.jsx` ya existente, puedes usar el hook para mostrar
"Iniciar sesión" o el nombre del usuario + botón de salir:

```jsx
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const { usuario, estaAutenticado, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav>
      {/* ...tu contenido actual del navbar... */}

      {estaAutenticado ? (
        <div>
          <span>Hola, {usuario.nombre}</span>
          <button onClick={() => { logout(); navigate("/"); }}>
            Cerrar sesión
          </button>
        </div>
      ) : (
        <Link to="/login">Iniciar sesión</Link>
      )}
    </nav>
  );
}
```

## 6. Para la evidencia en video de "acceso directo por URL"

1. Inicia sesión con un usuario que tenga rol "Usuario" (sin `gestionar_usuarios`).
2. Escribe directo en la barra de direcciones: `http://localhost:5173/admin`.
3. Debe redirigirte solo a `/no-autorizado`, sin dejarte ver el contenido,
   aunque tú mismo escribiste la URL a mano — eso es justo lo que pide la
   práctica en "Protección contra acceso directo por URL".
4. Repite el mismo paso, pero esta vez cierra sesión y entra directo a
   `/admin` sin loguearte -> te debe mandar a `/login`.
5. Por último, sube tu usuario a "Administrador" en pgAdmin (como hicimos
   antes por SQL), vuelve a iniciar sesión, y entra a `/admin` -> ahora sí
   debe dejarte pasar.

Esos 3 casos (sin sesión / con sesión pero sin permiso / con permiso) son tu
evidencia completa de control de acceso en el video.

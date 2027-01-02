// Resuelve "lat,lng" a una dirección legible con google.maps.Geocoder.
// El script de Maps JS se carga bajo demanda con la misma llave de
// VITE_GOOGLE_MAPS_API_KEY por si esta página no montó el mapa.
// Los resultados se guardan en memoria: no se repite la llamada para
// la misma ubicación. Devuelve null si no se pudo resolver.

const cacheDirecciones = new Map();
let cargandoMaps = null;

function cargarMaps() {
  if (window.google?.maps?.Geocoder) {
    return Promise.resolve();
  }
  if (!cargandoMaps) {
    cargandoMaps = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&loading=async`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        cargandoMaps = null;
        reject(new Error('No se pudo cargar Google Maps'));
      };
      document.head.appendChild(script);
    });
  }
  return cargandoMaps;
}

export async function direccionDeCoordenadas(latitud, longitud) {
  const clave = `${latitud},${longitud}`;
  if (cacheDirecciones.has(clave)) return cacheDirecciones.get(clave);

  let direccion = null;
  try {
    await cargarMaps();
    direccion = await new Promise((resolve) => {
      new google.maps.Geocoder().geocode(
        { location: { lat: Number(latitud), lng: Number(longitud) } },
        (resultados, estado) => {
          resolve(
            estado === 'OK' && resultados?.length
              ? resultados[0].formatted_address
              : null
          );
        }
      );
    });
  } catch (err) {
    console.error('[geocoder] No se pudo resolver la dirección:', err);
  }

  cacheDirecciones.set(clave, direccion);
  return direccion;
}

import { useEffect, useState } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { obtenerFondo } from "../services/fondoService";

const rutasConFondoAdministrable = ["/", "/catalogo", "/destacados"];

export default function useFondoPublico() {
  const { pathname } = useLocation();
  const [imagen, setImagen] = useState("");
  const usaFondoAdministrable = rutasConFondoAdministrable.some((ruta) =>
    matchPath(ruta, pathname)
  );

  useEffect(() => {
    if (!usaFondoAdministrable) return;

    let vigente = true;
    let consultando = false;

    async function actualizar() {
      if (consultando || document.hidden) return;

      consultando = true;
      try {
        const fondo = await obtenerFondo();
        if (vigente) setImagen(fondo?.imagen ?? "");
      } catch (error) {
        if (vigente) console.error("Error cargando fondo:", error);
      } finally {
        consultando = false;
      }
    }

    actualizar();
    document.addEventListener("visibilitychange", actualizar);
    const intervalo = window.setInterval(actualizar, 60_000);

    return () => {
      vigente = false;
      document.removeEventListener("visibilitychange", actualizar);
      window.clearInterval(intervalo);
    };
  }, [pathname, usaFondoAdministrable]);

  return usaFondoAdministrable ? imagen : "";
}

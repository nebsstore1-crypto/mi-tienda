import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { obtenerFondo } from "../services/fondoService";

export default function useFondoPublico() {
  const { pathname } = useLocation();
  const [imagen, setImagen] = useState("");

  useEffect(() => {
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
  }, [pathname]);

  return imagen;
}

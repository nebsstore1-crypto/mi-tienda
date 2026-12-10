import { useEffect, useState } from "react";
import { APERTURA_OFICIAL } from "../../lib/preapertura";
import {
  CLAVE_PREAPERTURA_LOCAL,
  obtenerPreapertura,
  usaPreaperturaLocal,
} from "../../services/preaperturaService";
import Preapertura from "../../pages/Preapertura";
import Layout from "./Layout";

function leerReloj() {
  return { local: Date.now(), monotono: performance.now() };
}

export default function AccesoTienda() {
  const [estado, setEstado] = useState(null);
  const [reloj, setReloj] = useState(leerReloj);
  const ahora = estado
    ? estado.horaServidor + Math.max(0, reloj.monotono - estado.recibidoEn)
    : reloj.local;
  const aperturaEn = estado?.apertura_en ?? APERTURA_OFICIAL;
  const cerrada = !estado || (estado.activo && ahora < Date.parse(aperturaEn));

  useEffect(() => {
    let consulta;
    let vigente = true;

    async function consultar() {
      if (document.hidden || consulta) return;
      consulta = new AbortController();
      try {
        const datos = await obtenerPreapertura(consulta.signal);
        const horaServidor = Date.parse(datos.hora_servidor);
        if (!Number.isFinite(horaServidor) || !Number.isFinite(Date.parse(datos.apertura_en))) {
          throw new Error("La configuración de preapertura tiene fechas inválidas.");
        }
        if (vigente) {
          const relojActual = leerReloj();
          setEstado({ ...datos, horaServidor, recibidoEn: relojActual.monotono });
          setReloj(relojActual);
        }
      } catch (errorConsulta) {
        if (vigente) {
          console.error("Error consultando la preapertura:", errorConsulta);
        }
      } finally {
        consulta = null;
      }
    }

    function actualizarDesdeOtraPestana(evento) {
      if (evento.key === CLAVE_PREAPERTURA_LOCAL || evento.key === null) consultar();
    }

    const local = usaPreaperturaLocal();
    consultar();
    if (local) window.addEventListener("storage", actualizarDesdeOtraPestana);
    const intervalo = window.setInterval(consultar, 30_000);
    document.addEventListener("visibilitychange", consultar);
    return () => {
      vigente = false;
      consulta?.abort();
      if (local) window.removeEventListener("storage", actualizarDesdeOtraPestana);
      window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", consultar);
    };
  }, []);

  useEffect(() => {
    if (!cerrada) return;
    const intervalo = window.setInterval(() => setReloj(leerReloj()), 250);
    return () => window.clearInterval(intervalo);
  }, [cerrada]);

  if (cerrada) {
    return <Preapertura aperturaEn={aperturaEn} ahora={ahora} />;
  }

  return <Layout />;
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { desdeCampoColombia, paraCampoColombia } from "../lib/preapertura";
import { guardarPreapertura, obtenerPreapertura, usaPreaperturaLocal } from "../services/preaperturaService";
import "../styles/admin.css";
import "../styles/adminPreapertura.css";

export default function AdminPreapertura() {
  const local = usaPreaperturaLocal();
  const [formulario, setFormulario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const consulta = new AbortController();
    obtenerPreapertura(consulta.signal)
      .then(({ activo, apertura_en }) => {
        if (!consulta.signal.aborted) {
          setFormulario({ activo, fecha: paraCampoColombia(apertura_en) });
        }
      })
      .catch((errorConsulta) => {
        if (!consulta.signal.aborted) {
          console.error("Error leyendo la preapertura:", errorConsulta);
          const faltaMigracion = ["PGRST202", "PGRST205", "42883", "42P01"].includes(errorConsulta.code);
          setError(faltaMigracion
            ? "Falta aplicar la migración de preapertura en Supabase (20261209000100_preapertura.sql)."
            : "No se pudo cargar la configuración. Recarga la página para reintentar.");
        }
      });
    return () => consulta.abort();
  }, []);

  function editar(cambios) {
    setFormulario((anterior) => ({ ...anterior, ...cambios }));
    setMensaje("");
    setError("");
  }

  async function guardar(evento) {
    evento.preventDefault();
    if (guardando || !formulario) return;
    const aperturaEn = desdeCampoColombia(formulario.fecha);
    if (!aperturaEn) {
      setError("Selecciona una fecha y hora válidas de Colombia.");
      return;
    }

    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      await guardarPreapertura(formulario.activo, aperturaEn);
      setMensaje(local ? "Configuración local guardada en este navegador." : "Configuración de preapertura guardada.");
    } catch (errorGuardado) {
      console.error("Error guardando la preapertura:", errorGuardado);
      setError("No se pudo guardar la configuración. Inténtalo de nuevo.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="admin-panel admin-preapertura">
      <header className="admin-header">
        <h1>Preapertura</h1>
        <p>{local
          ? "Modo de prueba. Los cambios se guardan en este navegador para esta dirección local."
          : "Programa cuándo se abrirá la tienda al público."}</p>
      </header>

      {formulario ? (
        <form className="admin-preapertura-form" onSubmit={guardar}>
          <label className="admin-preapertura-opcion">
            <input
              type="checkbox"
              checked={formulario.activo}
              disabled={guardando}
              onChange={(evento) => editar({ activo: evento.target.checked })}
            />
            Activar el modo preapertura
          </label>
          <label className="admin-preapertura-fecha">
            Fecha y hora de inauguración
            <input
              type="datetime-local"
              value={formulario.fecha}
              required
              disabled={guardando}
              onChange={(evento) => editar({ fecha: evento.target.value })}
              aria-describedby="ayuda-preapertura"
            />
          </label>
          <p id="ayuda-preapertura">
            Hora de Colombia (America/Bogota). La tienda se habilita al llegar la fecha programada
            o al desactivar el modo.
          </p>
          <button type="submit" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar configuración"}
          </button>
          {mensaje && <p role="status">{mensaje}</p>}
        </form>
      ) : !error && <p role="status">Cargando configuración…</p>}

      {error && <p className="admin-preapertura-error" role="alert">{error}</p>}

      <div className="admin-volver">
        <Link to="/admin" className="btn-volver">← Volver al panel</Link>
      </div>
    </main>
  );
}

import VistaImagen from "./VistaImagen";
import { useEffect, useState } from "react";
import { FORMATOS_IMAGEN, validarFormatoImagen } from "../../lib/formatoImagen";
import "../../styles/carouselAdmin.css";

import {
  agregarImagen,
  obtenerCarousel,
  eliminarImagen,
  moverImagen
} from "../../services/carouselService";

import { subirImagenCarousel } from "../../services/storageCarousel";

function CarouselAdmin() {

  const [imagenes, setImagenes] = useState([]);
  const [archivos, setArchivos] = useState([]);
  const [subiendo, setSubiendo] = useState(false);

  // ==========================================
  // CARGAR IMÁGENES
  // ==========================================

  function cargarImagenes() {
    return obtenerCarousel()
      .then(setImagenes)
      .catch((error) => {
        console.error(error);
        alert(error.message);
      });
  }

  useEffect(() => {

    cargarImagenes();

  }, []);


  // ==========================================
  // SELECCIONAR IMAGEN
  // ==========================================

  function seleccionarImagen(evento) {
    const seleccion = Array.from(evento.currentTarget.files, (archivo) => ({
      archivo,
      id: crypto.randomUUID(),
    }));
    try {
      seleccion.forEach(({ archivo }) => validarFormatoImagen(archivo));
      setArchivos(seleccion);
    } catch (error) {
      setArchivos([]);
      alert(error.message);
    } finally {
      evento.currentTarget.value = "";
    }
  }


  // ==========================================
  // SUBIR IMAGEN
  // ==========================================

  async function subir() {
    if (!archivos.length || subiendo) return;
    setSubiendo(true);
    const fallidas = [];
    const errores = [];
    try {
      for (const seleccion of archivos) {
        let url = seleccion.url;
        try {
          url ??= await subirImagenCarousel(seleccion.archivo);
          await agregarImagen(url);
        } catch (error) {
          fallidas.push({ ...seleccion, url });
          errores.push(seleccion.archivo.name + ": " + error.message);
        }
      }
      setArchivos(fallidas);
      await cargarImagenes();
      if (errores.length) alert(errores.join("\n"));
      else alert("Imágenes agregadas correctamente.");
    } finally {
      setSubiendo(false);
    }
  }


  // ==========================================
  // ELIMINAR
  // ==========================================

  async function eliminar(id) {

    const confirmar =
      window.confirm(
        "¿Seguro que deseas eliminar esta imagen?"
      );

    if (!confirmar) return;

    try {

      await eliminarImagen(id);

      alert("🗑️ Imagen eliminada");

      await cargarImagenes();

    } catch (error) {

      console.error(error);

      alert(error.message);

    }

  }
  // ==========================================
// MOVER IMAGEN
// ==========================================

async function mover(id, direccion) {

  try {

    await moverImagen(id, direccion);

    await cargarImagenes();

  } catch (error) {

    console.error(error);

    alert(error.message);

  }

}

  


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <div className="carousel-admin">


      {/* ======================================
          ENCABEZADO
      ====================================== */}

      <div className="carousel-header">

        <h2>
          🎞️ Administrador del Carrusel
        </h2>

        <p>
          Administra las imágenes que aparecen
          en el carrusel de la página de inicio.
        </p>

      </div>


      {/* ======================================
          SUBIR IMAGEN
      ====================================== */}

      <div className="carousel-upload">

        <h3>
          ➕ Agregar nueva imagen
        </h3>

        <p>
          Selecciona una imagen para agregarla
          al carrusel.
        </p>


        <label className="upload-box">

          <span className="upload-icon">
            📁
          </span>

          <span>
            Seleccionar imágenes
          </span>

          <input
            type="file"
            multiple
            disabled={subiendo}
            accept={FORMATOS_IMAGEN}
            onChange={seleccionarImagen}
          />

        </label>


        {/* VISTA PREVIA */}

        {archivos.map(({ archivo, id, url }) => (
          <div className="carousel-preview" key={id}>
            <VistaImagen archivo={archivo} perfil="banner" disabled={subiendo || Boolean(url)} />
          </div>
        ))}


        <button
          type="button"
          className="btn-subir-carousel"
          onClick={subir}
          disabled={subiendo || !archivos.length}
        >

          {subiendo
            ? "⏳ Subiendo..."
            : "💾 Guardar imagen"
          }

        </button>

      </div>


      {/* ======================================
          IMÁGENES GUARDADAS
      ====================================== */}

      <div className="carousel-listado">

        <div className="carousel-listado-header">

          <h3>
            🖼️ Imágenes del carrusel
          </h3>

          <span>
            {imagenes.length} imagen
            {imagenes.length !== 1 ? "es" : ""}
          </span>

        </div>


        {imagenes.length === 0 && (

          <div className="carousel-vacio">

            <div>
              🎞️
            </div>

            <p>
              No hay imágenes en el carrusel.
            </p>

            <small>
              Agrega una imagen para comenzar.
            </small>

          </div>

        )}


        <div className="lista-carousel">

          {imagenes.map((img, index) => (

            <div
              key={img.id}
              className="item-carousel"
            >

              {/* NÚMERO */}

              <div className="carousel-numero">

                Imagen {index + 1}

              </div>


              {/* IMAGEN */}

              <div className="carousel-imagen">

                <img
                  src={img.imagen}
                  alt={`Carrusel ${index + 1}`}
                />

              </div>


              {/* INFORMACIÓN */}

              <div className="carousel-info">

                <span className="carousel-estado">

                  🟢 Disponible

                </span>

              </div>


              {/* BOTONES */}

{/* ======================================
    ORDEN DEL CARRUSEL
====================================== */}

<div className="carousel-orden">

  {/* PRINCIPAL */}

  {index === 0 && (

    <div className="carousel-principal">

      ⭐ IMAGEN PRINCIPAL

    </div>

  )}


  <div className="carousel-botones">

    <button
      type="button"
      className="btn-mover"
      disabled={index === 0}
      onClick={() =>
        mover(img.id, "arriba")
      }
    >

      ⬆️ Subir

    </button>


    <button
      type="button"
      className="btn-mover"
      disabled={
        index === imagenes.length - 1
      }
      onClick={() =>
        mover(img.id, "abajo")
      }
    >

      ⬇️ Bajar

    </button>

  </div>

</div>


<button
  type="button"
  className="btn-eliminar-carousel"
  onClick={() =>
    eliminar(img.id)
  }
>

  🗑️ Eliminar

</button>

            </div>

          ))}

        </div>

      </div>

    </div>

  );

}

export default CarouselAdmin;
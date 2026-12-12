import FotosAdmin from "../components/admin/FotosAdmin";
import PrecioProducto from "../components/catalogo/PrecioProducto";
import VistaImagen from "../components/admin/VistaImagen";
import { useRef, useState } from "react";
import "../styles/admin.css";
import VolverAlPanel from "../components/admin/VolverAlPanel";

import { guardarProductoConOpciones, obtenerImagenesProducto } from "../services/productosService";
import { eliminarImagen, subirImagen } from "../services/storageService";
import {
  FORMATOS_IMAGEN_PRODUCTO,
  ImagenProductoInvalida,
  validarArchivoImagenProducto,
} from "../lib/imagenProducto";

import ColoresProducto from "../components/admin/ColoresProducto";
import TablaProductos from "../components/admin/TablaProductos";


function AdminProductos() {
  const [revisionTabla, setRevisionTabla] = useState(0);

  // ==========================================
  // PRODUCTO
  // ==========================================

  const [producto, setProducto] = useState({

    nombre: "",
    precio: "",
    descuento_porcentaje: "",
    categoria: "Hombre",
    marca: "",
    stock: "",
    tallas: "",
    estado: "Nuevo",
    descripcion: "",
    imagen: null

  });


  // ==========================================
  // IMAGEN PRINCIPAL
  // ==========================================



  const [colores, setColores] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [estadoFotos, setEstadoFotos] = useState("");
  const [editadas, setEditadas] = useState(false);
  const solicitudFotos = useRef(0);



  // ==========================================
  // PRODUCTO EDITANDO
  // ==========================================

  const [productoEditando, setProductoEditando] =
    useState(null);


  // ==========================================
  // CAMBIO NUEVO
  // CONTROLAR GUARDADO
  // ==========================================

  const [guardando, setGuardando] =
    useState(false);


  // ==========================================
  // CAMBIAR CAMPOS
  // ==========================================

  function handleChange(e) {

    setProducto({

      ...producto,

      [e.target.name]: e.target.value

    });

  }


  // ==========================================
  // IMAGEN PRINCIPAL
  // ==========================================

  function seleccionarImagen(e) {

    const file = e.target.files[0];

    if (!file) return;

    try {
      validarArchivoImagenProducto(file);
    } catch (error) {
      e.currentTarget.value = "";
      alert(error.message);
      return;
    }



    setProducto({

      ...producto,

      imagen: file

    });

  }


  // ==========================================
  // EDITAR PRODUCTO
  // ==========================================

  async function editar(productoSeleccionado) {
    if (guardando) return;
    const solicitud = ++solicitudFotos.current;
    setFotos([]);
    setEditadas(false);
    setEstadoFotos("cargando");

    setProductoEditando(
      productoSeleccionado
    );


    setProducto({

      nombre:
        productoSeleccionado.nombre,

      precio:
        productoSeleccionado.precio,
      descuento_porcentaje: productoSeleccionado.descuento_porcentaje ?? "",

      categoria:
        productoSeleccionado.categoria,

      marca:
        productoSeleccionado.marca,

      stock:
        productoSeleccionado.stock,

      tallas: productoSeleccionado.tallas?.join(", ") ?? "",

      estado:
        productoSeleccionado.estado,

      descripcion:
        productoSeleccionado.descripcion,

      imagen:
        productoSeleccionado.imagen

    });




    setColores((productoSeleccionado.colores ?? []).map((color, indice) => ({
      ...color,
      clave: `existente-${indice}`,
      usarPrincipal: color.imagen === productoSeleccionado.imagen,
    })));


    window.scrollTo({

      top: 0,

      behavior: "smooth"

    });
    try {
      const guardadas = await obtenerImagenesProducto(productoSeleccionado.id);
      if (solicitud !== solicitudFotos.current) return;
      setFotos(guardadas.map(({ id, imagen }) => ({ id, imagen })));
      setEstadoFotos("");
    } catch {
      if (solicitud === solicitudFotos.current) setEstadoFotos("error");
    }

  }


  // ==========================================
  // GUARDAR PRODUCTO
  // ==========================================

  async function guardarProducto(e) {
    e.preventDefault();
    if (guardando || estadoFotos === "cargando") return;

    const formulario = e.currentTarget;
    const tallas = [...new Set(producto.tallas.split(",").map((talla) => talla.trim()).filter(Boolean))];
    const nombres = colores.map(({ nombre }) => nombre.trim().toLocaleLowerCase("es-CO"));
    if (nombres.includes("") || new Set(nombres).size !== nombres.length) {
      alert("Escribe un nombre distinto para cada color.");
      return;
    }
    if (colores.some((color) => !(color.usarPrincipal ? producto.imagen : color.imagen))) {
      alert("Agrega una foto para cada color o selecciona la foto principal.");
      return;
    }
    if (!productoEditando && !producto.imagen && colores.length === 0) {
      alert("Agrega una foto principal o una variante con foto para mostrar el producto en el catálogo.");
      return;
    }

    setGuardando(true);

    const subidas = [];
    let guardadoSolicitado = false;

    async function subirArchivo(archivo) {
      const url = await subirImagen(archivo);
      subidas.push(url);
      return url;
    }

    try {
      const imagen = producto.imagen instanceof File
        ? await subirArchivo(producto.imagen)
        : producto.imagen;

      const variantes = [];
      for (const color of colores) {
        let foto = color.usarPrincipal ? imagen : color.imagen;
        if (foto instanceof File) foto = await subirArchivo(foto);
        variantes.push({
          nombre: color.nombre.trim(),
          codigo: color.codigo,
          imagen: foto,
          disponible: color.disponible,
        });
      }

      const galeria = editadas ? [] : undefined;
      if (galeria) {
        for (const { imagen: foto } of fotos) {
          if (foto === producto.imagen) continue;
          galeria.push(foto instanceof File ? await subirArchivo(foto) : foto);
        }
      }
      guardadoSolicitado = true;
      await guardarProductoConOpciones({
        ...producto,
        id: productoEditando?.id ?? null,
        precio: Number(producto.precio),
        descuento_porcentaje: producto.estado === "Oferta" ? Number(producto.descuento_porcentaje) : null,
        stock: Number(producto.stock),
        tallas,
        colores: variantes,
        imagen: imagen || variantes.find((color) => color.disponible)?.imagen || variantes[0]?.imagen || null,
      }, galeria);

      setRevisionTabla((revision) => revision + 1);
      alert(productoEditando ? "Producto actualizado." : "Producto agregado.");
      formulario.reset();
      limpiarFormulario();
    } catch (error) {
      // Después de enviar la solicitud, el servidor pudo guardar aunque se perdiera la respuesta.
      const faltaMigracion = ["PGRST202", "42703"].includes(error?.code);
      if (!guardadoSolicitado || faltaMigracion) {
        await Promise.allSettled(subidas.map(eliminarImagen));
      } else {
        setRevisionTabla((revision) => revision + 1);
      }

      console.error("Error guardando producto:", error);
      alert(error instanceof ImagenProductoInvalida
        ? error.message
        : faltaMigracion
        ? "Falta aplicar las migraciones del formulario de productos en Supabase."
        : guardadoSolicitado
        ? "No se pudo confirmar el guardado. Revisa la tabla antes de reintentar."
        : "No se pudieron subir las imágenes. El producto no se guardó.");
    } finally {
      setGuardando(false);
    }
  }


  // ==========================================
  // LIMPIAR FORMULARIO
  // ==========================================

  function limpiarFormulario() {
    solicitudFotos.current++;
    setFotos([]);
    setEditadas(false);
    setEstadoFotos("");

    setProducto({

      nombre: "",
      precio: "",
    descuento_porcentaje: "",
      categoria: "Hombre",
      marca: "",
      stock: "",
      tallas: "",
      estado: "Nuevo",
      descripcion: "",
      imagen: null

    });




    setColores([]);


    setProductoEditando(null);

  }


  // ==========================================
  // RENDER
  // ==========================================

  return (

    <div className="admin">
      <VolverAlPanel />


      <h1>
        📦 Administración de Productos
      </h1>


      {/* =====================================
          FORMULARIO
      ===================================== */}

      <form
        className="form-admin"
        onSubmit={guardarProducto}
      >


        <input
          type="text"
          name="nombre"
          placeholder="Nombre del producto"
          value={producto.nombre}
          onChange={handleChange}
          required
        />


        <input
          type="number"
          name="precio"
          placeholder={producto.estado === "Oferta" ? "Precio original" : "Precio"}
          min={producto.estado === "Oferta" ? 1 : undefined}
          value={producto.precio}
          onChange={handleChange}
          required
        />


        <select
          name="categoria"
          value={producto.categoria}
          onChange={handleChange}
        >

          <option value="Hombre">
            Hombre
          </option>

          <option value="Mujer">
            Mujer
          </option>

          <option value="Niño">
            Niño
          </option>

        </select>


        <input
          type="text"
          name="marca"
          placeholder="Marca"
          value={producto.marca}
          onChange={handleChange}
        />


        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={producto.stock}
          onChange={handleChange}
        />


        <label>
          Tallas disponibles, separadas por comas
          <input
            type="text"
            name="tallas"
            placeholder="36, 37, 38, 39"
            value={producto.tallas}
            onChange={handleChange}
          />
        </label>

        <select
          name="estado"
          value={producto.estado}
          onChange={handleChange}
        >

          <option value="Nuevo">
            Nuevo
          </option>

          <option value="Oferta">
            Oferta
          </option>

          <option value="Normal">
            Normal
          </option>

        </select>

        {producto.estado === "Oferta" && (
          <label>
            Descuento (%)
            <input name="descuento_porcentaje" type="number" min="1" max="99" step="1"
              value={producto.descuento_porcentaje} onChange={handleChange} required />
            {Number(producto.precio) > 0 && <PrecioProducto producto={producto} />}
          </label>
        )}


        <textarea
          name="descripcion"
          placeholder="Descripción"
          value={producto.descripcion}
          onChange={handleChange}
        />


        {/* =====================================
            IMAGEN PRINCIPAL
        ===================================== */}

        <div className="contenedor-imagen">

          <h3>
            🖼️ Imagen principal
          </h3>


          <input
            key={productoEditando?.id ?? "nuevo"}
            type="file"
            accept={FORMATOS_IMAGEN_PRODUCTO}
            aria-describedby="formatos-foto-producto"
            onChange={seleccionarImagen}
          />
          <p id="formatos-foto-producto">JPG, PNG o WebP · Hasta 2 MB por foto · Nombre de hasta 80 caracteres</p>


          {producto.imagen instanceof File ? (
            <VistaImagen archivo={producto.imagen} perfil="producto" className="preview-imagen" disabled={guardando} />
          ) : producto.imagen && (
            <img src={producto.imagen} alt="Vista previa" className="preview-imagen" />
          )}

        </div>


        {estadoFotos === "cargando" && <p role="status">Cargando fotografías…</p>}
        {estadoFotos === "error" && <p role="alert">No se pudieron cargar las fotos. Abre el producto de nuevo para editar su galería.</p>}
        <FotosAdmin fotos={fotos} disabled={guardando || Boolean(estadoFotos)}
          onChange={(nuevas) => {
            if (!producto.imagen && nuevas.length) {
              const [portada, ...secundarias] = nuevas;
              setProducto((actual) => ({ ...actual, imagen: portada.imagen }));
              setFotos(secundarias);
            } else {
              setFotos(nuevas);
            }
            setEditadas(true);
          }}
          onPrincipal={(foto) => {
            setProducto((actual) => ({ ...actual, imagen: foto.imagen }));
            setFotos(fotos.flatMap((item) => item.id !== foto.id ? [item]
              : producto.imagen && producto.imagen !== foto.imagen
                ? [{ id: crypto.randomUUID(), imagen: producto.imagen }] : []));
            setEditadas(true);
          }} />

        <ColoresProducto
          colores={colores}
          onChange={setColores}
          tieneImagen={Boolean(producto.imagen)}
          guardando={guardando}
        />

        {/* =====================================
            BOTÓN GUARDAR
        ===================================== */}

        <button
          type="submit"
          disabled={guardando}
        >

          {guardando

            ? "⏳ Guardando..."

            : productoEditando

              ? "Actualizar Producto"

              : "Guardar Producto"

          }

        </button>


        {/* =====================================
            CANCELAR EDICIÓN
        ===================================== */}

        {productoEditando && (

          <button
            type="button"
            onClick={limpiarFormulario}
            disabled={guardando}
          >

            Cancelar edición

          </button>

        )}


      </form>


      {/* =====================================
          TABLA DE PRODUCTOS
      ===================================== */}

      <TablaProductos
        key={revisionTabla}
        onEditar={editar}
      />


    </div>

  );

}


export default AdminProductos;

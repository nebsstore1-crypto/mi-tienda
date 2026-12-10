import { useCallback, useEffect, useState } from "react";
import { obtenerProductos } from "../services/productosService";

function useProductos() {

  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarProductos = useCallback(() => {
    return obtenerProductos()
      .then(setProductos)
      .catch((error) => {
        console.error("Error cargando productos:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {

    cargarProductos();

  }, [cargarProductos]);

  return {

    productos,
    loading,
    recargar: cargarProductos

  };

}

export default useProductos;

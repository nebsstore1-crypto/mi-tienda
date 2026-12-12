import { lazy, Suspense } from "react";
import { BrowserRouter, Outlet, Routes, Route } from "react-router-dom";

import AccesoTienda from "../components/layout/AccesoTienda";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";


// ==========================================
// PÁGINAS PRINCIPALES
// ==========================================

import Inicio from "../pages/Inicio";
import Catalogo from "../pages/Catalogo";
import Hombre from "../pages/Hombre";
import Mujer from "../pages/Mujer";
import Nino from "../pages/Nino";
import Informacion from "../pages/Informacion";
import Destacados from "../pages/Destacados";
import Categorias from "../pages/categorias";

import Producto from "../pages/Producto";


// ==========================================
// ADMIN
// ==========================================

import Login from "../pages/Login";

import Admin from "../pages/Admin";
import AdminCarousel from "../pages/AdminCarousel";
import AdminFondos from "../pages/AdminFondos";
import AdminPreapertura from "../pages/AdminPreapertura";


// ==========================================
// PROTECCIÓN ADMIN
// ==========================================

import AdminProtegido from "../components/admin/AdminProtegido";


const AdminProductos = lazy(() => import("../pages/AdminProductos"));

function AppRouter() {

  return (

    <BrowserRouter>

      <Routes>


        {/* =====================================
            PÁGINA PRINCIPAL
        ===================================== */}

        <Route
          path="/"
          element={<AccesoTienda />}
        >

          {/* INICIO */}

          <Route
            index
            element={<Inicio />}
          />


          {/* CATÁLOGO */}

          <Route
            path="catalogo"
            element={<Catalogo />}
          />


          {/* CATEGORÍAS */}

          <Route
            path="categorias"
            element={<Categorias />}
          />


          {/* DESTACADOS */}

          <Route
            path="destacados"
            element={<Destacados />}
          />


          {/* HOMBRE */}

          <Route
            path="hombre"
            element={<Hombre />}
          />


          {/* MUJER */}

          <Route
            path="mujer"
            element={<Mujer />}
          />


          {/* NIÑO */}

          <Route
            path="nino"
            element={<Nino />}
          />


          {/* INFORMACIÓN */}

          <Route
            path="informacion"
            element={<Informacion />}
          />


          {/* PRODUCTO */}

          <Route
            path="producto/:id"
            element={<Producto />}
          />

        </Route>



        {/* =====================================
            LOGIN ADMIN
            ESTA RUTA NO ESTÁ PROTEGIDA
        ===================================== */}

        <Route
          path="/admin/login"
          element={<Login />}

        />



        {/* =====================================
            ADMINISTRACIÓN PROTEGIDA
        ===================================== */}

        <Route
          path="/admin"
          element={
            <AdminProtegido>
              <div className="admin-layout">
                <Navbar />
                <Outlet />
                <Footer />
              </div>
            </AdminProtegido>
          }
        >
          <Route index element={<Admin />} />
          <Route path="productos" element={
            <Suspense fallback={<p role="status">Cargando productos…</p>}>
              <AdminProductos />
            </Suspense>
          } />
          <Route path="carousel" element={<AdminCarousel />} />
          <Route path="fondos" element={<AdminFondos />} />
          <Route path="preapertura" element={<AdminPreapertura />} />
        </Route>

      </Routes>

    </BrowserRouter>

  );

}

export default AppRouter;

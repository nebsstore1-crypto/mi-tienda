import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logo from "../../assets/images/logo.png";

export default function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="logo">
          <Link to="/" onClick={cerrarMenu}>
            <img src={logo} alt="NESB Store" className="logo-img" />
            <span className="logo-text">NESB</span>
          </Link>
        </div>

        <button
          type="button"
          className={`menu-toggle${menuAbierto ? " activo" : ""}`}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-controls="menu-principal"
          aria-expanded={menuAbierto}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav id="menu-principal" className={`menu${menuAbierto ? " menu-abierto" : ""}`}>
          <NavLink to="/" onClick={cerrarMenu}>Inicio</NavLink>
          {pathname !== "/" && <NavLink to="/catalogo" onClick={cerrarMenu}>Catálogo</NavLink>}
          <NavLink to="/hombre" onClick={cerrarMenu}>Hombre</NavLink>
          <NavLink to="/mujer" onClick={cerrarMenu}>Mujer</NavLink>
          <NavLink to="/nino" onClick={cerrarMenu}>Niños</NavLink>
          <NavLink to="/destacados" onClick={cerrarMenu}>Novedades</NavLink>
          <NavLink to="/informacion" onClick={cerrarMenu}>Información</NavLink>
          <NavLink to="/admin" className="admin-btn admin-mobile" onClick={cerrarMenu} aria-label="Panel de administración" title="Panel de administración"><i className="fa-solid fa-gear" aria-hidden="true" /></NavLink>
        </nav>

        <Link to="/admin" className="admin-btn admin-desktop" onClick={cerrarMenu} aria-label="Panel de administración" title="Panel de administración"><i className="fa-solid fa-gear" aria-hidden="true" /></Link>
      </div>
    </header>
  );
}

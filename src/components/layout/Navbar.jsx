import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
          <Link to="/" onClick={cerrarMenu}>Inicio</Link>
          {pathname !== "/" && <Link to="/catalogo" onClick={cerrarMenu}>Catálogo</Link>}
          <Link to="/hombre" onClick={cerrarMenu}>Hombre</Link>
          <Link to="/mujer" onClick={cerrarMenu}>Mujer</Link>
          <Link to="/nino" onClick={cerrarMenu}>Niños</Link>
          <Link to="/destacados" onClick={cerrarMenu}>Novedades</Link>
          <Link to="/informacion" onClick={cerrarMenu}>Información</Link>
          <Link to="/admin" className="admin-btn admin-mobile" onClick={cerrarMenu}>⚙️ Admin</Link>
        </nav>

        <Link to="/admin" className="admin-btn admin-desktop" onClick={cerrarMenu}>⚙️ Admin</Link>
      </div>
    </header>
  );
}

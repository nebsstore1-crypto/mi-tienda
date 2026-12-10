import "../../styles/hero.css";

import useFondoPublico from "../../hooks/useFondoPublico";
import { Link } from "react-router-dom";

import Carousel from "./Carousel";

function Hero() {
  const fondo = useFondoPublico();


  return (

    <section className="hero">

      {/* ==================================
          FONDO
      ================================== */}

      {fondo && (

        <img
          src={fondo}
          alt=""
          className="hero-banner"
        />

      )}


      {/* ==================================
          CAPA OSCURA
      ================================== */}

      <div className="hero-overlay"></div>


      {/* ==================================
          CONTENIDO
      ================================== */}

      <div className="hero-content">

        {/* CARRUSEL */}

        <div className="hero-carousel">

          <Carousel />

        </div>


        {/* BOTÓN */}

        <Link
          to="/catalogo"
          className="btn-primary"
        >

          👟 Explorar Catálogo

        </Link>

      </div>

    </section>

  );

}


export default Hero;

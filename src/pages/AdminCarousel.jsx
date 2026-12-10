import "../styles/admin.css";
import VolverAlPanel from "../components/admin/VolverAlPanel";
import CarouselAdmin from "../components/admin/CarouselAdmin";

function AdminCarousel() {

  return (

    <div className="admin">
      <VolverAlPanel />

      <h1>🎞️ Administración del Carrusel</h1>

      <CarouselAdmin />

    </div>

  );

}

export default AdminCarousel;
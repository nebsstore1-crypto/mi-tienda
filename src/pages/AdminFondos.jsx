import "../styles/admin.css";
import VolverAlPanel from "../components/admin/VolverAlPanel";
import FondoAdmin from "../components/admin/FondoAdmin";

function AdminFondos() {

  return (

    <div className="admin">
      <VolverAlPanel />

      <h1>🎨 Administración de Fondos</h1>

      <FondoAdmin />

    </div>

  );

}

export default AdminFondos;
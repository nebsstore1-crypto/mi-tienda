import { Link } from "react-router-dom";

export default function VolverAlPanel() {
  return (
    <div className="admin-regresar">
      <Link to="/admin" className="btn-volver">← Volver al panel</Link>
    </div>
  );
}

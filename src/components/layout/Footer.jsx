import "../../styles/footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <p className="footer-credit">Creado por Juan Esteban</p>

        <p>
        © {new Date().getFullYear()} <strong>NESB </strong>
        </p>

        <p>
          Renacer como el ave fenix, siempre con la esperanza de un nuevo comienzo.
        </p>

      </div>

    </footer>
  );
}

export default Footer;

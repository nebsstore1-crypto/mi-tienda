import "../../styles/footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <p>
        © {new Date().getFullYear()} <strong>NESB </strong>
        </p>

        <p>
          Renacer como el ave fénix, con la fuerza de lo vivido y la esperanza de lo que está por venir.
        </p>

        <p className="footer-credit">El inge Juan Esteban Sanchez Bermudez ×_× </p>

      </div>

    </footer>
  );
}

export default Footer;

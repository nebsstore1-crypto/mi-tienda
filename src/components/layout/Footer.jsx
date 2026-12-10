import "../../styles/footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        Copyright © {new Date().getFullYear()} <strong>NESB Store</strong>
        {" | Diseñado por Ing. Juan Esteban Sanchez Bermudez ×_×"}
      </p>
    </footer>
  );
}

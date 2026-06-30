import { motion } from "framer-motion";
import { Button } from "../common/Button";
import { Link } from "react-router-dom";

const links = [
  { label: "Producto", href: "#solucion" },
  { label: "IA", href: "#ia" },
  { label: "Dashboard", href: "#dashboard" },
  { label: "Precios", href: "#precios" },
];

export function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 inset-x-0 z-50"
    >
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="glass flex items-center justify-between rounded-2xl px-5 py-3">
          <a href="/" className="flex items-center gap-2">
            <div className="bg-gradient-brand size-8 rounded-lg shadow-elegant grid place-items-center text-primary-foreground font-display font-bold">G</div>
            <span className="font-display text-lg font-semibold tracking-tight">GOSYT</span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-foreground transition-colors">{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/login">Iniciar sesión</Link>
            </Button>
            <Button size="sm" className="bg-gradient-brand text-primary-foreground shadow-elegant hover:opacity-95">Solicitar Demo</Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

export default Navbar;

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../common/Button";
import { Link } from "react-router-dom";
import { LeadModal } from "../../features/lead/components/LeadModal";
const links = [
  { label: "Producto", href: "#solucion" },
  { label: "IA", href: "#ia" },
  { label: "Dashboard", href: "#dashboard" },
  { label: "Precios", href: "#precios" },
];

export function Navbar() {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);

  const openModal = () => {
    setIsDemoModalOpen(true);
  };

  const closeModal = () => {
    setIsDemoModalOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 inset-x-0 z-50"
    >
      <div className="mx-auto mt-4 max-w-6xl px-4">
        <div className="glass flex items-center justify-between rounded-2xl px-5 py-3">
          <a href="/" className="flex items-center gap-2">
            <img src="gosytLogo.png" alt="GOSYT" className="w-20" />
            <span className="font-display text-lg font-semibold tracking-tight">
              GOSYT
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-[#00A4C4] transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 ">
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex border "
            >
              <Link to="/login">Iniciar sesión</Link>
            </Button>
            <Button
              size="sm"
              onClick={openModal}
              className="bg-gradient-brand text-primary-foreground shadow-elegant hover:opacity-95"
            >
              Solicitar Demo
            </Button>
          </div>
        </div>
      </div>
      <LeadModal isOpen={isDemoModalOpen} onClose={closeModal} />
    </motion.nav>
  );
}

export default Navbar;

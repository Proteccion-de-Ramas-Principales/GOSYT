import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../common/Button";
import NavMobile from "./NavMobile";
import { Link } from "react-router-dom";
import { LeadModal } from "../../features/lead/components/LeadModal";
import type { NavLink } from "./NavMobile";

const links: NavLink[] = [
  { label: "Producto", href: "#solucion" },
  { label: "IA", href: "#ia" },
  { label: "Dashboard", href: "#dashboard" },
  { label: "Precios", href: "#precios" },
];
import { GiHamburgerMenu } from "react-icons/gi";

export function Navbar() {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState<boolean>(false);
  const [ isNavMobileOpen, setIsNavMobileOpen] = useState<boolean>(false);

  const openModal = () => {
    setIsDemoModalOpen(true);
  };

  const openNavMobile = () => {
    setIsNavMobileOpen(!isNavMobileOpen);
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
      <div className="mx-auto mt-4 max-w-5xl px-4">
        <div className="glass flex items-center justify-between rounded-2xl px-5 py-3">

          <a href="/" className="flex items-center gap-2">
<<<<<<< HEAD
            <img src="/gosytLogo.png" alt="GOSYT" className="w-20" />
=======
            <img src="/gosyt.png" alt="GOSYT" className="w-20" />
>>>>>>> 459654aa99b4bce5a638f119c8b7ed8ce649f3f9
            <span className="font-display text-lg font-semibold tracking-tight">
              GOSYT
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-brand-accent transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="hidden md:flex  items-center  gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="lg:inline-flex border "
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
          {/** Button Mobile */}
          <button
            onClick={openNavMobile}
            className="md:hidden "
          >
            <GiHamburgerMenu size={30} />
          </button>
        </div>
        {/* NavMobile */}
        <NavMobile
          links={links}
          isOpen={isNavMobileOpen}
          openModal={openModal}
          onClose={() => setIsNavMobileOpen(false)}
        />
      </div>
      <LeadModal isOpen={isDemoModalOpen} onClose={closeModal} />
    </motion.nav>
  );
}

export default Navbar;

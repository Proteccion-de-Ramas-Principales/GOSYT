import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Button from "@/components/common/Button";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavMobileProps {
  links: NavLink[];
  isOpen: boolean;
  openModal: () => void;
  onClose: () => void;
}

const containerVariants = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export default function NavMobile({
  links,
  isOpen,
  openModal,
  onClose,
}: NavMobileProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key (a11y)
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Close on click outside (UX)
  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [isOpen, onClose]);

  // Prevent body scroll while menu is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          role="dialog"
          aria-label="Menú de navegación"
          aria-expanded={isOpen}
          tabIndex={-1}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
          className="md:hidden glass rounded-2xl px-5 py-3 mt-2 w-full ml-2 focus:outline-none"
        >
          <nav className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-brand-accent transition-colors border-b"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 items-center mt-4">
            <Button variant="ghost" size="sm" className="inline-flex border">
              <Link to="/login" onClick={onClose}>
                Iniciar sesión
              </Link>
            </Button>
            <Button
              size="sm"
              onClick={() => {
                openModal();
                onClose();
              }}
              className="bg-gradient-brand text-primary-foreground shadow-elegant hover:opacity-95"
            >
              Solicitar Demo
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

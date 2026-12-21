import { useState } from "react";
import { ComingSoonModal } from "./ComingSoonModal";
import { Link } from "react-router-dom";

interface FooterLink {
  label: string;
  href: string;
  isPhase2?: boolean;
  isComingSoon?: boolean;
}

interface FooterCol {
  title: string;
  links: FooterLink[];
}

export default function Footer() {
  const [comingSoonFeature, setComingSoonFeature] = useState<string | null>(
    null,
  );
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false);

  const cols: FooterCol[] = [
    {
      title: "Producto",
      links: [
        { label: "Plataforma (MVP)", href: "#solucion" },
        { label: "Órdenes de trabajo", href: "#dashboard" },
        { label: "Planes y Precios", href: "#precios" },
        {
          label: "App móvil nativa",
          href: "#",
          isPhase2: true,
          isComingSoon: true,
        },
        {
          label: "Integraciones ERP",
          href: "#",
          isPhase2: true,
          isComingSoon: true,
        },
      ],
    },
    {
      title: "Empresa",
      links: [
        { label: "Sobre nosotros", href: "#beneficios" },
        { label: "Clientes y Casos", href: "#testimonios" },
        {
          label: "Portal de empleo",
          href: "#",
          isPhase2: true,
          isComingSoon: true,
        },
        {
          label: "Blog técnico",
          href: "#",
          isPhase2: true,
          isComingSoon: true,
        },
      ],
    },
    {
      title: "Recursos",
      links: [
        {
          label: "Soporte WhatsApp",
          href: "https://wa.me/573001234567?text=Hola%20equipo%20GOSYT,%20necesito%20soporte%20t%C3%A9cnico.",
        },
        { label: "Guía de inicio rápido", href: "#", isComingSoon: true },
        {
          label: "Documentación API",
          href: "#",
          isPhase2: true,
          isComingSoon: true,
        },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Términos del servicio", href: "/terminos" },
        { label: "Política de privacidad", href: "/privacidad" },
        { label: "Seguridad de la información", href: "/privacidad" },
      ],
    },
  ];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    link: FooterLink,
  ) => {
    if (link.isComingSoon || link.isPhase2) {
      e.preventDefault();
      setComingSoonFeature(link.label);
      setIsComingSoonOpen(true);
      return;
    }

    if (link.href.startsWith("#")) {
      if (window.location.pathname === "/") {
        e.preventDefault();
        const targetElement = document.querySelector(link.href);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        e.preventDefault();
        window.location.href = `/${link.href}`;
      }
    }
  };

  return (
    <>
      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2">
                <div className="size-16 rounded-lg grid place-items-center text-primary-foreground font-display font-bold">
                  <Link to="/">
                    <img
                      src="/gosyt.png"
                      alt="GOSYT"
                      className="object-contain max-h-12"
                    />
                  </Link>
                </div>
                <span className="font-display text-xl font-bold tracking-tight">
                  GOSYT
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground max-w-xs leading-relaxed">
                Software integral para la gestión y control de órdenes de
                trabajo y mantenimiento técnico.
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs text-brand-accent">
                <span className="size-2 rounded-full bg-brand-accent animate-pulse" />
                <span>Enlaces turquesa: Hoja de ruta Fase 2</span>
              </div>
            </div>

            {cols.map((c) => (
              <div key={c.title}>
                <div className="text-sm font-semibold text-foreground">
                  {c.title}
                </div>
                <ul className="mt-3 space-y-2">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith("/") ? (
                        <Link
                          to={l.href}
                          className="text-xs transition-colors flex items-center gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground font-normal"
                        >
                          {l.label}
                        </Link>
                      ) : (
                        <a
                          href={l.href}
                          onClick={(e) => handleLinkClick(e, l)}
                          target={
                            l.href.startsWith("http") ? "_blank" : undefined
                          }
                          rel={
                            l.href.startsWith("http")
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className={`text-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
                            l.isPhase2
                              ? "text-brand-accent/80 hover:text-brand-accent font-medium"
                              : "text-muted-foreground hover:text-foreground font-normal"
                          }`}
                        >
                          {l.label}
                          {l.isPhase2 && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded-sm bg-brand-accent/15 text-brand-accent font-semibold">
                              Fase 2
                            </span>
                          )}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-wrap justify-between items-center gap-3 text-xs text-muted-foreground">
            <span>
              © {new Date().getFullYear()} GOSYT. Todos los derechos reservados.
            </span>
            <span>
              Gestión de mantenimiento inteligente · Hecho para equipos en
              terreno
            </span>
          </div>
        </div>
      </footer>

      <ComingSoonModal
        isOpen={isComingSoonOpen}
        onClose={() => setIsComingSoonOpen(false)}
        featureName={comingSoonFeature || ""}
        durationMs={8000}
      />
    </>
  );
}

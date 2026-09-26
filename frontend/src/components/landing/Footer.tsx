export default function Footer() {
  const cols = [
    { title: "Producto", links: ["Plataforma", "IA", "App móvil", "Integraciones", "Precios"] },
    { title: "Empresa", links: ["Sobre nosotros", "Clientes", "Blog", "Carreras"] },
    { title: "Recursos", links: ["Documentación", "Guías", "API", "Soporte"] },
    { title: "Legal", links: ["Términos", "Privacidad", "Seguridad"] },
  ];
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="size-20 rounded-lg grid place-items-center text-primary-foreground font-display font-bold">
                <img src="/public/gosyt.png" alt="GOSYT" />
              </div>
              <span className="font-display text-lg font-semibold tracking-tight">GOSYT</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground max-w-xs">
              El centro de control para operaciones modernas.
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <div className="text-sm font-semibold">{c.title}</div>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 pt-6 border-t border-border flex flex-wrap justify-between items-center gap-3 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} GOSYT. Todos los derechos reservados.</span>
          <span>Operación inteligente · Hecho con precisión</span>
        </div>
      </div>
    </footer>
  );
}


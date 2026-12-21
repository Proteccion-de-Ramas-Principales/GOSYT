import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound, Lock, Server, ShieldAlert, ShieldCheck } from "lucide-react";

const practices = [
  {
    icon: Server,
    title: "Aislamiento Multiempresa en Servidor",
    desc: "Cada petición valida la identidad, el rol y el identificador de empresa directamente desde el token JWT en el servidor, evitando accesos cruzados entre empresas cliente.",
  },
  {
    icon: KeyRound,
    title: "Autenticación y Cookies Protegidas",
    desc: "Las contraseñas se almacenan cifradas mediante hashing seguro. Las sesiones usan tokens de corta duración y refresh tokens en cookies httpOnly sobre HTTPS.",
  },
  {
    icon: ShieldAlert,
    title: "Defensa HTTP y Control de Tasa",
    desc: "Aplicamos cabeceras de seguridad (Helmet), listas estrictas de orígenes CORS y límites de peticiones (rate limiting) en rutas de autenticación y registro.",
  },
  {
    icon: Lock,
    title: "WebSockets, Pagos y Archivos Validados",
    desc: "El chat y las notificaciones en tiempo real autentican el handshake con JWT. Los pagos se procesan mediante Stripe con firma de webhooks, y los documentos adjuntos se validan por tipo y tamaño.",
  },
];

export default function SecurityPage() {
  return (
    <section className="pt-28 pb-20 px-4">
      <div className="mx-auto max-w-4xl bg-white border border-gray-100 rounded-2xl shadow-sm p-6 sm:p-10 space-y-6 text-sm text-brand-text-muted leading-relaxed">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline mb-4"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>
          <div className="flex items-center gap-2 text-brand font-semibold text-xs uppercase tracking-wider">
            <ShieldCheck className="size-4" />
            Seguridad de la Información
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-brand-text">
            Cómo protegemos los datos en GOSYT
          </h1>
          <p className="mt-2 text-sm text-brand-text-muted">
            Resumen transparente de los controles técnicos activos en la
            plataforma para proteger la operación de tu empresa.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {practices.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-slate-50/70 p-4 space-y-2"
            >
              <div className="size-9 rounded-lg bg-brand/10 text-brand grid place-items-center">
                <item.icon className="size-4" />
              </div>
              <h2 className="text-sm font-bold text-brand-text">{item.title}</h2>
              <p className="text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 text-xs space-y-1.5">
          <p className="font-bold text-brand-text">
            Divulgación responsable y soporte de seguridad
          </p>
          <p>
            Si detectas cualquier vulnerabilidad o actividad inusual en tu
            cuenta, repórtala de inmediato a{" "}
            <a
              href="mailto:soporte@gosyt.com"
              className="font-semibold text-brand hover:underline"
            >
              soporte@gosyt.com
            </a>{" "}
            para revisarla y atenderla con prioridad.
          </p>
        </div>
      </div>
    </section>
  );
}

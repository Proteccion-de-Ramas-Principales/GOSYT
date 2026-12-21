import { Link } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";

export default function PrivacyPage() {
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
            <Lock className="size-4" />
            Protección de Datos
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-brand-text">
            Política de Privacidad y Tratamiento de Datos — GOSYT
          </h1>
          <p className="mt-1 text-xs text-gray-400">
            Última actualización: diciembre de 2026
          </p>
        </div>

        <div className="space-y-4">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              1. Datos que Recopilamos
            </h2>
            <p>
              Al solicitar una demostración o usar GOSYT recopilamos únicamente
              los datos necesarios para operar el servicio: nombre, empresa,
              correo electrónico, número telefónico, documentos de verificación
              voluntariamente adjuntados en procesos de subsanación, así como la
              información operativa de órdenes y usuarios creada dentro de la
              cuenta de cada empresa.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              2. Finalidad del Tratamiento
            </h2>
            <p>Sus datos personales se utilizan exclusivamente para:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Verificar su identidad y validar solicitudes de acceso demo o
                corrección de datos por correo electrónico o WhatsApp.
              </li>
              <li>
                Prevenir fraudes, registros falsos o accesos no autorizados.
              </li>
              <li>
                Habilitar el funcionamiento técnico de la plataforma, soporte y
                gestión de suscripciones.
              </li>
            </ul>
            <p>
              <strong>GOSYT no vende ni comercializa</strong> sus datos
              personales ni los de sus empleados a terceros.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              3. Proveedores Tecnológicos y Seguridad
            </h2>
            <p>
              Para prestar el servicio nos apoyamos en proveedores reconocidos
              con cifrado en tránsito (HTTPS/TLS): infraestructura en la nube
              para aplicación y bases de datos, envío de correos transaccionales
              (Resend), almacenamiento de archivos multimedia (Cloudinary) y
              procesamiento seguro de pagos (Stripe). Las contraseñas se
              almacenan cifradas mediante algoritmos de hash y el acceso a las
              sesiones se protege con tokens firmados y cookies{" "}
              <code>httpOnly</code>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              4. Derechos del Titular (Conocer, Actualizar y Suprimir)
            </h2>
            <p>
              Conforme a la normativa aplicable de protección de datos personales
              (incluyendo la Ley 1581 de 2012 en Colombia y principios
              equivalentes), el titular puede solicitar en cualquier momento
              conocer, actualizar, rectificar o eliminar sus datos escribiendo a{" "}
              <a
                href="mailto:soporte@gosyt.com"
                className="text-brand font-semibold hover:underline"
              >
                soporte@gosyt.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}

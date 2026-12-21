import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function TermsPage() {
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
            Documento Legal
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-brand-text">
            Términos y Condiciones del Servicio — GOSYT
          </h1>
          <p className="mt-1 text-xs text-gray-400">
            Última actualización: diciembre de 2026
          </p>
        </div>

        <div className="space-y-4">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              1. Aceptación y Objeto
            </h2>
            <p>
              Al solicitar una demostración, registrarse o utilizar la plataforma{" "}
              <strong>GOSYT</strong>, el usuario o representante de la empresa
              cliente acepta íntegramente estos Términos y Condiciones y la{" "}
              <Link to="/privacidad" className="text-brand font-semibold hover:underline">
                Política de Privacidad
              </Link>
              . GOSYT es una plataforma SaaS para la gestión operativa de
              órdenes de trabajo, equipos técnicos y seguimiento SLA.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              2. Veracidad de Datos y Prevención de Fraudes
            </h2>
            <p>
              El solicitante declara bajo su responsabilidad que toda la
              información suministrada (nombre completo, empresa, correo
              electrónico, número telefónico y documentos adjuntos en procesos
              de verificación o subsanación) es veraz, exacta, actual y que
              cuenta con autorización legítima para representar a la empresa
              indicada.
            </p>
            <p>
              GOSYT se reserva el derecho unilateral de{" "}
              <strong>
                rechazar, suspender o eliminar definitivamente
              </strong>{" "}
              cualquier solicitud de acceso, cuenta de prueba o cuenta activa en
              la que se detecten datos falsos, suplantación de identidad,
              automatización abusiva (spam) o uso contrario a la ley, sin
              obligación de indemnización alguna.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              3. Alcance del Servicio (MVP en Evolución)
            </h2>
            <p>
              La plataforma se presta bajo modalidad{" "}
              <strong>&ldquo;tal cual&rdquo; (AS IS)</strong> y{" "}
              <strong>&ldquo;según disponibilidad&rdquo;</strong>. Las
              funcionalidades etiquetadas en el sitio web o dentro de la
              aplicación como <em>&ldquo;En construcción&rdquo;</em>,{" "}
              <em>&ldquo;Próximamente&rdquo;</em> o <em>&ldquo;Fase 2&rdquo;</em>{" "}
              tienen carácter meramente informativo sobre la hoja de ruta del
              producto y no constituyen una obligación exigible ni garantía de
              fecha de entrega.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              4. Responsabilidad sobre Datos Cargados por el Cliente
            </h2>
            <p>
              Cada empresa cliente es única y exclusiva responsable de la
              licitud de los datos de sus empleados, técnicos, líderes y
              clientes finales que cargue en GOSYT (incluyendo cargas masivas por
              Excel, mensajes de chat y órdenes de trabajo), garantizando haber
              obtenido las autorizaciones correspondientes conforme a la
              normativa aplicable.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              5. Planes, Pagos y Cancelación
            </h2>
            <p>
              Las suscripciones comerciales se gestionan mediante la pasarela de
              pagos <strong>Stripe</strong>. GOSYT no almacena números completos
              de tarjetas ni códigos CVV. El acceso a las funcionalidades del
              plan contratado se mantiene activo durante la vigencia del período
              pagado. La empresa puede optar por no renovar o solicitar soporte
              para la cancelación o eliminación de su cuenta escribiendo a{" "}
              <a
                href="mailto:soporte@gosyt.com"
                className="text-brand font-semibold hover:underline"
              >
                soporte@gosyt.com
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-brand-text">
              6. Limitación de Responsabilidad
            </h2>
            <p>
              En la máxima medida permitida por la ley aplicable, GOSYT no será
              responsable por daños indirectos, lucro cesante, pérdida de
              oportunidades comerciales o interrupciones causadas por fallos de
              conectividad del usuario o de proveedores externos de
              infraestructura en la nube. En cualquier caso, la responsabilidad
              total acumulada de GOSYT frente a una empresa cliente quedará
              limitada como máximo al valor efectivamente pagado por dicha
              empresa durante los últimos treinta (30) días de servicio.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}

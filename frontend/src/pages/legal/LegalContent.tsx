export function TermsContent() {
  return (
    <div className="space-y-4 text-sm text-brand-text-muted leading-relaxed">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          1. Aceptación y Objeto
        </h2>
        <p>
          Al solicitar una demostración, registrarse o utilizar la plataforma{" "}
          <strong>GOSYT</strong>, el usuario o representante de la empresa
          cliente acepta íntegramente estos Términos y Condiciones y la Política
          de Privacidad. GOSYT es una plataforma SaaS para la gestión operativa
          de órdenes de trabajo, equipos técnicos y seguimiento SLA.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          2. Veracidad de Datos y Prevención de Fraudes
        </h2>
        <p>
          El solicitante declara bajo su responsabilidad que toda la información
          suministrada (nombre completo, empresa, correo electrónico, número
          telefónico y documentos adjuntos en procesos de verificación o
          subsanación) es veraz, exacta, actual y que cuenta con autorización
          legítima para representar a la empresa indicada.
        </p>
        <p>
          GOSYT se reserva el derecho unilateral de{" "}
          <strong>rechazar, suspender o eliminar definitivamente</strong>{" "}
          cualquier solicitud de acceso, cuenta de prueba o cuenta activa en la
          que se detecten datos falsos, suplantación de identidad,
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
          funcionalidades etiquetadas en el sitio web o dentro de la aplicación
          como <em>&ldquo;En construcción&rdquo;</em>,{" "}
          <em>&ldquo;Próximamente&rdquo;</em> o <em>&ldquo;Fase 2&rdquo;</em>{" "}
          tienen carácter meramente informativo sobre la hoja de ruta del
          producto y no constituyen una obligación exigible ni garantía de fecha
          de entrega.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          4. Responsabilidad sobre Datos Cargados por el Cliente
        </h2>
        <p>
          Cada empresa cliente es única y exclusiva responsable de la licitud de
          los datos de sus empleados, técnicos, líderes y clientes finales que
          cargue en GOSYT (incluyendo cargas masivas por Excel, mensajes de chat
          y órdenes de trabajo), garantizando haber obtenido las autorizaciones
          correspondientes conforme a la normativa aplicable.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          5. Planes, Pagos y Cancelación
        </h2>
        <p>
          Las suscripciones comerciales se gestionan mediante la pasarela de
          pagos <strong>Stripe</strong>. GOSYT no almacena números completos de
          tarjetas ni códigos CVV. El acceso a las funcionalidades del plan
          contratado se mantiene activo durante la vigencia del período pagado.
          La empresa puede optar por no renovar o solicitar soporte para la
          cancelación o eliminación de su cuenta escribiendo a{" "}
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
          conectividad del usuario o de proveedores externos de infraestructura
          en la nube. En cualquier caso, la responsabilidad total acumulada de
          GOSYT frente a una empresa cliente quedará limitada como máximo al
          valor efectivamente pagado por dicha empresa durante los últimos
          treinta (30) días de servicio.
        </p>
      </section>
    </div>
  );
}

export function PrivacyContent() {
  return (
    <div className="space-y-4 text-sm text-brand-text-muted leading-relaxed">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          1. Datos que Recopilamos
        </h2>
        <p>
          Al solicitar una demostración o usar GOSYT recopilamos únicamente los
          datos necesarios para operar el servicio: nombre, empresa, correo
          electrónico, número telefónico, documentos de verificación
          voluntariamente adjuntados en procesos de subsanación, así como la
          información operativa de órdenes y usuarios creada dentro de la cuenta
          de cada empresa.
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
          <strong>GOSYT no vende ni comercializa</strong> sus datos personales ni
          los de sus empleados a terceros.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-brand-text">
          3. Proveedores Tecnológicos y Seguridad
        </h2>
        <p>
          Para prestar el servicio nos apoyamos en proveedores reconocidos con
          cifrado en tránsito (HTTPS/TLS): infraestructura en la nube para
          aplicación y bases de datos, envío de correos transaccionales
          (Resend), almacenamiento de archivos multimedia (Cloudinary) y
          procesamiento seguro de pagos (Stripe). Las contraseñas se almacenan
          cifradas mediante algoritmos de hash y el acceso a las sesiones se
          protege con tokens firmados y cookies <code>httpOnly</code>.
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
  );
}

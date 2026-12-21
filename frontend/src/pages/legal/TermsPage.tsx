import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { TermsContent } from "./LegalContent";

export default function TermsPage() {
  return (
    <section className="pt-28 pb-20 px-4">
      <div className="mx-auto max-w-4xl bg-white border border-gray-100 rounded-2xl shadow-sm p-6 sm:p-10 space-y-6">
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

        <TermsContent />
      </div>
    </section>
  );
}

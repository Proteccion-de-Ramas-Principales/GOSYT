import { Link } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { PrivacyContent } from "./LegalContent";

export default function PrivacyPage() {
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

        <PrivacyContent />
      </div>
    </section>
  );
}

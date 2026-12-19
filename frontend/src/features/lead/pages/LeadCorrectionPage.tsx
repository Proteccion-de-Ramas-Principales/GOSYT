import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, FileUp, Loader2, Trash2 } from "lucide-react";
import {
    getLeadCorrectionInfoApi,
    submitLeadCorrectionApi,
    type LeadCorrectionInfo,
} from "../api/leadCorrection.api";
import { showErrorToast, showSuccessToast } from "@/services/alert";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export default function LeadCorrectionPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [leadInfo, setLeadInfo] = useState<LeadCorrectionInfo | null>(null);

    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [codeCountry, setCodeCountry] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        let isMounted = true;

        async function loadInfo() {
            if (!token.trim()) {
                setLoadError("No se encontró el token de corrección en el enlace.");
                setLoading(false);
                return;
            }

            try {
                const info = await getLeadCorrectionInfoApi(token);
                if (!isMounted) return;
                setLeadInfo(info);
                setName(info.name || "");
                setCompany(info.company || "");
                setCodeCountry(String(info.codeCountry || ""));
                setPhoneNumber(String(info.phoneNumber || ""));
            } catch (err) {
                if (!isMounted) return;
                setLoadError(
                    err instanceof Error ? err.message : "No pudimos validar tu enlace de corrección."
                );
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        loadInfo();
        return () => {
            isMounted = false;
        };
    }, [token]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!ALLOWED_MIME_TYPES.includes(file.type)) {
            showErrorToast("Archivo no permitido", "Solo se aceptan imágenes JPG, PNG, WEBP o PDF.");
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            showErrorToast("Archivo muy pesado", "El documento no puede superar los 10 MB.");
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        setSelectedFile(file);
    };

    const handleClearFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !company.trim() || !codeCountry.trim() || !phoneNumber.trim()) {
            showErrorToast("Campos incompletos", "Por favor completa todos los campos requeridos.");
            return;
        }

        setSubmitting(true);
        try {
            const msg = await submitLeadCorrectionApi({
                token,
                name: name.trim(),
                company: company.trim(),
                codeCountry: codeCountry.trim(),
                phoneNumber: phoneNumber.trim(),
                file: selectedFile,
            });
            showSuccessToast(msg);
            setSubmittedMessage(msg);
        } catch (err) {
            showErrorToast(
                "Error",
                err instanceof Error ? err.message : "No se pudo enviar la corrección."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white border border-gray-100 shadow-lg p-6 sm:p-8">
                <div className="mb-6">
                    <span className="inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                        GOSYT · Subsanación de solicitud
                    </span>
                    <h1 className="mt-3 text-2xl font-bold text-brand-text">
                        Actualiza tu solicitud de Demo
                    </h1>
                </div>

                {loading && (
                    <div className="flex flex-col items-center justify-center py-12 text-brand-text-muted">
                        <Loader2 className="size-8 animate-spin text-brand mb-3" />
                        <p className="text-sm">Validando enlace de corrección...</p>
                    </div>
                )}

                {!loading && loadError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 space-y-3">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="size-5 shrink-0 text-red-600 mt-0.5" />
                            <div>
                                <p className="font-semibold">Enlace inválido o expirado</p>
                                <p className="mt-1">{loadError}</p>
                            </div>
                        </div>
                        <Link
                            to="/"
                            className="inline-block rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-light transition"
                        >
                            Volver al inicio
                        </Link>
                    </div>
                )}

                {!loading && !loadError && submittedMessage && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950 space-y-3">
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 mt-0.5" />
                            <div>
                                <p className="font-semibold">¡Información enviada!</p>
                                <p className="mt-1">{submittedMessage}</p>
                            </div>
                        </div>
                        <Link
                            to="/"
                            className="inline-block rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-light transition"
                        >
                            Ir a GOSYT
                        </Link>
                    </div>
                )}

                {!loading && !loadError && !submittedMessage && leadInfo && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {leadInfo.correctionComment && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                                <p className="font-semibold text-amber-800">
                                    Observación del equipo GOSYT:
                                </p>
                                <p className="mt-1 whitespace-pre-line">{leadInfo.correctionComment}</p>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                Correo registrado
                            </label>
                            <input
                                type="email"
                                value={leadInfo.email}
                                disabled
                                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-3.5 py-2.5 text-sm text-gray-500"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                    Nombre completo *
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-brand-text focus:border-brand focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                    Empresa *
                                </label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-brand-text focus:border-brand focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                    Indicativo *
                                </label>
                                <input
                                    type="text"
                                    value={codeCountry}
                                    onChange={(e) => setCodeCountry(e.target.value)}
                                    placeholder="+57"
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-brand-text focus:border-brand focus:outline-none"
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                    Teléfono / WhatsApp *
                                </label>
                                <input
                                    type="text"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-brand-text focus:border-brand focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-brand-text-muted mb-1">
                                Documento o soporte adicional (opcional · JPG, PNG, WEBP o PDF máx. 10 MB)
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-brand/50 bg-brand/5 px-4 py-2 text-xs font-semibold text-brand hover:bg-brand/10 transition"
                                >
                                    <FileUp className="size-4" />
                                    {selectedFile ? "Cambiar archivo" : "Adjuntar documento"}
                                </button>
                                {selectedFile && (
                                    <div className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-1.5 text-xs text-brand-text">
                                        <span className="max-w-50 truncate">{selectedFile.name}</span>
                                        <button
                                            type="button"
                                            onClick={handleClearFile}
                                            aria-label="Quitar archivo"
                                            className="text-red-500 hover:text-red-700 cursor-pointer"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-full bg-brand py-2.5 px-5 text-sm font-semibold text-white hover:bg-brand-light transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? "Enviando corrección..." : "Enviar datos corregidos"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

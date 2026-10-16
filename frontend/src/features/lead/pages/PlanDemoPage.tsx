import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Eye, EyeOff, KeyRound, Loader2, MailCheck } from "lucide-react";
import { useLead } from "../hooks/useLead";
import { useAuthApi } from "@/features/auth/api/useAuthApi";
import { showErrorAlert, showSuccessToast } from "@/services/alert";
import { IRegisterPayload } from "@/types/payload";

type TokenStatus = "missing" | "validating" | "invalid" | "valid";

// interface PlanDemoForm extends IRegisterPayload {
//     id?: number | undefined;
//     companyName: string;
//     email: string;
//     firstName: string;
//     secondName: string;
//     firstLastName: string;
//     secondLastName: string;
//     role?: UserRole;
//     password: string;
//     confirmPassword: string;
// }

const EMPTY_FORM: IRegisterPayload = {
    companyName: "",
    email: "",
    firstName: "",
    secondName: "",
    firstLastName: "",
    secondLastName: "",
    password: "",
    confirmPassword: "",
};

const inputClass =
    "py-2 px-3 w-full bg-brand-bg border border-brand-border outline-none rounded-lg text-brand-text placeholder:text-brand-pending focus:border-brand transition-colors disabled:opacity-60";

// Página pública para completar el registro demo desde el Magic Link.
// El backend ya validó y pre-registró empresa/email: aquí solo se
// confirman datos y se crea la contraseña (el POST va en la pieza 3).
export default function PlanDemoPage() {
    
    const { registerOwnerAndCompany } = useAuthApi();

    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") ?? "";
    const { handleValidateInvitationToken, loading } = useLead();

    const [status, setStatus] = useState<TokenStatus>(token ? "validating" : "missing");
    const [tokenError, setTokenError] = useState<string>("");
    const [form, setForm] = useState<IRegisterPayload>(EMPTY_FORM);
    const [formErrors, setFormErrors] = useState<Partial<Record<keyof IRegisterPayload, string>>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const navigateTo = useNavigate();

    useEffect(() => {
        if (!token) {
            setStatus("missing");
            return;
        }
        let cancelled = false;
        const validate = async () => {
            setStatus("validating");
            try {
                const lead = await handleValidateInvitationToken(token);
                if (cancelled) return;
                setForm((prev) => ({
                    ...prev,
                    companyName: lead?.company ?? "",
                    email: lead?.email ?? "",
                    role: "owner"
                }));
                setStatus("valid");
            } catch (error) {
                if (cancelled) return;
                setTokenError(error instanceof Error ? error.message : "Token de invitación inválido.");
                setStatus("invalid");
            }
        };
        validate();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const validateForm = (values: IRegisterPayload): Partial<Record<keyof IRegisterPayload, string>> => {
        const errors: Partial<Record<keyof IRegisterPayload, string>> = {};
        if (!values.companyName?.trim()) errors.companyName = "La empresa es obligatoria";
        if (!values.firstName.trim()) errors.firstName = "El nombre es obligatorio";
        if (!values.firstLastName.trim()) errors.firstLastName = "El apellido es obligatorio";
        if (values.password?.length && values.password.length < 6) errors.password = "Mínimo 6 caracteres";
        if (values.confirmPassword !== values.password) errors.confirmPassword = "No coincide con la contraseña";
        return errors;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const errors = validateForm(form);
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) return;
        // TODO pieza 3: POST auth/register-owner con el token + payload
        try {
            const payload = {
                ...form,
                token,
            }

            const response = await registerOwnerAndCompany(payload);
            console.log("response de login:", response);

            if(response?.success){
                console.log("inicio exitoso")
                showSuccessToast(response?.message || "Registro exitoso");
                setTimeout(() => {
                        navigateTo('/login', {replace: true});
                }, 3000)
            }
            
        } catch (error: unknown) {
            if(error instanceof Error && error?.message){
                showErrorAlert("Error", error?.message);
            }
            
        }
    };

    return (
        <div className="bg-brand-bg min-h-screen flex items-center justify-center p-6">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-brand-border">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand mb-3">
                        <KeyRound className="size-6" />
                    </div>
                    <h2 className="text-2xl font-bold uppercase tracking-[3px] text-brand-text">
                        Activa tu <span className="text-brand-accent">Demo</span>
                    </h2>
                    <p className="text-sm text-brand-text-muted mt-2">
                        Confirma tus datos y crea tu contraseña para activar los 20 días de demo.
                    </p>
                </div>

                {status === "missing" && (
                    <div className="rounded-xl border border-brand-error/30 bg-brand-error/5 p-4 text-sm font-semibold text-brand-error flex gap-2">
                        <AlertTriangle className="size-5 shrink-0" />
                        Enlace inválido: falta el token de invitación. Revisa el correo que te enviamos.
                    </div>
                )}

                {status === "validating" && (
                    <div className="flex flex-col items-center gap-3 py-8 text-brand-text-muted">
                        <Loader2 className="size-8 animate-spin text-brand" />
                        <p className="text-sm font-medium">Validando tu invitación...</p>
                    </div>
                )}

                {status === "invalid" && (
                    <div className="rounded-xl border border-brand-error/30 bg-brand-error/5 p-4 text-sm">
                        <p className="font-semibold text-brand-error flex gap-2">
                            <AlertTriangle className="size-5 shrink-0" />
                            No pudimos validar tu invitación
                        </p>
                        <p className="text-brand-text-muted mt-2">{tokenError}</p>
                        <p className="text-brand-text-muted mt-1">
                            Si crees que es un error, contacta con soporte.
                        </p>
                    </div>
                )}

                {status === "valid" && (
                    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                        <div className="rounded-xl bg-brand-bg border border-brand-border p-3 text-sm">
                            <p className="flex items-center gap-2 font-semibold text-brand-text">
                                <MailCheck className="size-4 text-success" />
                                Invitación verificada
                            </p>
                            <p className="text-brand-text-muted mt-1 truncate">{form.email}</p>
                        </div>

                        <div>
                            <label htmlFor="companyName" className="block text-sm font-medium text-brand-text mb-1">
                                Empresa
                            </label>
                            <input
                                id="companyName"
                                name="companyName"
                                value={form.companyName}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="Nombre de tu empresa"
                            />
                            {formErrors.companyName && (
                                <p className="text-xs text-brand-error mt-1">{formErrors.companyName}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-brand-text mb-1">
                                Correo
                            </label>
                            <input
                                id="email"
                                name="email"
                                value={form.email}
                                disabled
                                className={inputClass}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="firstName" className="block text-sm font-medium text-brand-text mb-1">
                                    Nombre *
                                </label>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Nombre"
                                />
                                {formErrors.firstName && (
                                    <p className="text-xs text-brand-error mt-1">{formErrors.firstName}</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="secondName" className="block text-sm font-medium text-brand-text mb-1">
                                    Segundo nombre
                                </label>
                                <input
                                    id="secondName"
                                    name="secondName"
                                    value={form.secondName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Opcional"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="firstLastName" className="block text-sm font-medium text-brand-text mb-1">
                                    Apellido *
                                </label>
                                <input
                                    id="firstLastName"
                                    name="firstLastName"
                                    value={form.firstLastName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Apellido"
                                />
                                {formErrors.firstLastName && (
                                    <p className="text-xs text-brand-error mt-1">{formErrors.firstLastName}</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="secondLastName" className="block text-sm font-medium text-brand-text mb-1">
                                    Segundo apellido
                                </label>
                                <input
                                    id="secondLastName"
                                    name="secondLastName"
                                    value={form.secondLastName}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Opcional"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-brand-text mb-1">
                                Contraseña *
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    className={`${inputClass} pr-10`}
                                    placeholder="Mínimo 6 caracteres"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute top-1/2 -translate-y-1/2 right-3 text-brand-text-muted hover:text-brand-text cursor-pointer"
                                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                >
                                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                                </button>
                            </div>
                            {formErrors.password && (
                                <p className="text-xs text-brand-error mt-1">{formErrors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-brand-text mb-1">
                                Confirmar contraseña *
                            </label>
                            <div className="relative">
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirm ? "text" : "password"}
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    className={`${inputClass} pr-10`}
                                    placeholder="Repite tu contraseña"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm((v) => !v)}
                                    className="absolute top-1/2 -translate-y-1/2 right-3 text-brand-text-muted hover:text-brand-text cursor-pointer"
                                    aria-label={showConfirm ? "Ocultar confirmación" : "Mostrar confirmación"}
                                >
                                    {showConfirm ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                                </button>
                            </div>
                            {formErrors.confirmPassword && (
                                <p className="text-xs text-brand-error mt-1">{formErrors.confirmPassword}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-brand-accent text-brand-dark font-bold uppercase text-sm w-full py-3 px-4 rounded-lg hover:bg-brand-accent/80 transition-colors cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Validando..." : "Activar mi demo"}
                        </button>
                    </form>
                )}

                <p className="flex items-center justify-center gap-2 mt-4 text-sm text-brand-text-muted">
                    ¿Ya tienes cuenta?{" "}
                    <Link to="/login" className="font-bold text-brand-text hover:text-brand-accent transition-colors">
                        Inicia sesión
                    </Link>
                </p>
            </div>
        </div>
    );
}

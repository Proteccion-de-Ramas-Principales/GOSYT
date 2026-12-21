import { useRef, useState } from "react";
import { Upload, UserCheck, UserPlus } from "lucide-react";
import { useEmployeeForm } from "@/features/employees/hooks/useEmployeeForm";
import { INPUT_CONFIG } from "@/config/inputs";

interface FormEmpleadoProps {
  mode?: "create" | "edit";
  employeeId?: number | undefined;
  onCloseModal?: () => void;
  className?: string;
  submitLabel?: string;
}

export function MainForm({
  mode = "create",
  employeeId,
  onCloseModal,
  className,
  submitLabel,
}: FormEmpleadoProps) {
  const { form, handleInputChange, handleFileChange, handleFormSubmit } =
    useEmployeeForm({ mode, employeeId, onCloseModal });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>("");

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFileName(file ? file.name : "");
    handleFileChange(e);
  };

  const fullName = [form.firstName, form.firstLastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return (
    <form
      onSubmit={handleFormSubmit}
      className={
        className ||
        "w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 bg-brand-card border border-brand-border shadow-sm p-5 sm:p-6 rounded-2xl"
      }
    >
      {/* Cabecera a ancho completo para no desalinear las 2 columnas */}
      <div className="md:col-span-2 flex items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-text">
          {mode === "edit" ? (
            <UserCheck className="size-4 text-brand" />
          ) : (
            <UserPlus className="size-4 text-brand" />
          )}
          <span>
            {mode === "edit"
              ? `Editando: ${fullName || "Usuario"}`
              : "Nuevo empleado"}
          </span>
        </div>
        <span className="text-xs text-brand-text-muted">
          Campos opcionales según actualización
        </span>
      </div>

      {/* Campos dinámicos */}
      {Object.values(INPUT_CONFIG)
        .filter((input) => input.name !== "avatar")
        .map((input) => (
          <div key={input.name} className="flex flex-col min-w-0">
            <label
              htmlFor={input.name}
              className="text-xs font-semibold text-brand-text-muted mb-1.5 flex items-center gap-1"
            >
              {input.label}
              {input.required && <span className="text-brand-error">*</span>}
            </label>
            <input
              id={input.name}
              type={input.type}
              name={input.name}
              placeholder={input.placeholder}
              required={input.required}
              value={(form[input.name] as string) || ""}
              autoComplete={input.name === "password" ? "new-password" : "off"}
              onChange={handleInputChange}
              className="w-full px-3.5 py-2.5 text-sm bg-brand-bg border border-brand-border rounded-xl text-brand-text focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all placeholder:text-brand-text-muted/70"
            />
          </div>
        ))}

      {/* Foto de perfil estilizada con useRef */}
      <div className="flex flex-col min-w-0">
        <label
          htmlFor="avatar"
          className="text-xs font-semibold text-brand-text-muted mb-1.5"
        >
          Foto de perfil
        </label>
        <input
          ref={fileInputRef}
          id="avatar"
          type="file"
          name="avatar"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={handleFilePick}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm bg-brand-bg border border-dashed border-brand/40 rounded-xl text-brand-text hover:bg-brand/5 hover:border-brand transition-colors cursor-pointer"
        >
          <Upload className="size-4 shrink-0 text-brand" />
          <span className="truncate text-left">
            {selectedFileName || "Subir foto (JPG, PNG o WEBP)"}
          </span>
        </button>
      </div>

      {/* Pie de acciones a ancho completo */}
      <div className="md:col-span-2 flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 mt-1 border-t border-gray-100">
        {onCloseModal && (
          <button
            type="button"
            onClick={onCloseModal}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-brand-text-muted hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand-accent hover:bg-brand-accent/85 text-sm font-bold text-brand-dark shadow-xs transition-all cursor-pointer"
        >
          {submitLabel ||
            (mode === "create" ? "Crear Empleado" : "Actualizar Empleado")}
        </button>
      </div>
    </form>
  );
}

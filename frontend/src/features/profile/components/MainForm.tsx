import { useEmployeeForm } from "@/features/employees/hooks/useEmployeeForm";
import { INPUT_CONFIG } from "@/config/inputs";

interface FormEmpleadoProps {
    mode?: "create" | "edit";  // modo del formulario
    employeeId?: number | undefined;
    onCloseModal?: () => void;
    className?: string;
    submitLabel?: string;
}


export function MainForm({ mode = "create", employeeId, onCloseModal, className, submitLabel }: FormEmpleadoProps) {

    const {
        form, 
         
        handleInputChange, 
        handleFileChange,
        handleFormSubmit,
    } = useEmployeeForm({mode, employeeId, onCloseModal});

    return (

        <form onSubmit={handleFormSubmit} className={className ? `${className}` : ` w-[80%] m-auto  grid bg-white shadow-lg p-4 rounded-2xl grid-cols-2 md:grid-cols-2 gap-x-10 gap-y-6`}>
            <h3 className="text-brand-text font-semibold text-sm mb-2">
                {mode === "edit" ? `Editando: ${form.firstName} ${form.firstLastName}` : "Creando"}
            </h3>

            {/**Input Dinamicos */}
            {Object.values(INPUT_CONFIG)
                .filter((input) => input.name !== "avatar")
                .map((input) => (
                    <div key={input.name} className="flex flex-col">
                        <label htmlFor={input.name} className="text-brand-text-muted font-semibold mb-1 flex items-center gap-1">
                            {input.label} {input.required && <span className="text-brand-error">*</span>}
                        </label>
                        <input
                            id={input.name}
                            type={input.type}
                            name={input.name}
                            placeholder={input.placeholder}
                            required={input.required}
                            value={form[input.name] as string || ""}
                            autoComplete={input.name == "password" ? "new-password" : "off"}
                            onChange={handleInputChange}
                            className="p-3 bg-brand-bg border border-brand-border rounded-lg text-brand-text focus:border-brand-accent focus:ring-2 focus:ring-brand-accent transition-all placeholder:text-brand-text-muted"
                        />
                    </div>
                ))
            }
            <div className="flex flex-col">
                <label
                    htmlFor="avatar"
                    className="text-brand-text-muted font-semibold mb-1 flex items-center gap-1"
                >
                    foto perfil
                </label>
                <input
                    id="avatar"
                    type="file"
                    name="avatar"
                    onChange={handleFileChange}
                    className="p-3 bg-brand-bg border border-brand-border rounded-lg text-brand-text focus:border-brand-accent focus:ring-2 focus:ring-brand-accent cursor-pointer transition-all placeholder:text-brand-text-muted"
                />
            </div>
            <button className="bg-brand-accent text-brand-dark px-6 py-3 rounded-lg font-bold cursor-pointer w-1xl hover:bg-brand-accent/80 transition-colors">
                {
                    submitLabel || (mode == "create" ? "Crear Empleado" : "Actualizar Empleado")
                }
            </button>
        </form>

    )
}

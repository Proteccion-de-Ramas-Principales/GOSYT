import { Mail, Pencil, Phone, Trash2 } from "lucide-react";
import Button from "@/components/common/Button";
import ImageWithFallback from "@/components/common/ImageWithFallback";

interface EmployeeCardProps {
  id: number;
  firstName: string;
  secondName: string | null | undefined;
  firstLastName: string;
  secondLastName: string | null | undefined;
  email: string;
  role?: string | null | undefined;
  telefono?: string | null | undefined;
  avatar?: string | null | undefined;
  isEditing: boolean;
  onEditing: () => void;
  onDelete: () => void;
}

const roleBadgeStyles: Record<string, string> = {
  owner: "bg-indigo-100 text-indigo-800",
  jefe: "bg-amber-100 text-amber-800",
  tecnico: "bg-emerald-100 text-emerald-800",
};

export default function EmployeeCard({
  firstName,
  secondName,
  firstLastName,
  secondLastName,
  email,
  role,
  telefono,
  avatar,
  isEditing,
  onEditing,
  onDelete,
}: EmployeeCardProps) {
  const fullName = [firstName, secondName, firstLastName, secondLastName]
    .filter(Boolean)
    .join(" ");
  const normalizedRole = (role || "sin rol").toLowerCase();
  const badgeClass =
    roleBadgeStyles[normalizedRole] || "bg-slate-100 text-slate-700";

  return (
    <div className="bg-white border border-brand-border h-full flex flex-col justify-between p-4 rounded-xl shadow-2xs hover:shadow-md transition-shadow gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <ImageWithFallback
          src={avatar || undefined}
          alt={fullName}
          className="size-14 shrink-0 rounded-full object-cover border border-brand-border"
        />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h3 className="text-sm font-bold text-brand-text truncate">
              {fullName}
            </h3>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClass}`}
            >
              {role || "Sin rol"}
            </span>
          </div>

          <p className="text-xs text-brand-text-muted flex items-center gap-1.5 break-all">
            <Mail className="size-3.5 shrink-0 text-brand" />
            <span>{email}</span>
          </p>

          <p className="text-xs text-brand-text-muted flex items-center gap-1.5">
            <Phone className="size-3.5 shrink-0 text-brand" />
            <span>{telefono || "Sin teléfono"}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        <Button
          name="Editar"
          onClick={onEditing}
          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-accent/90 hover:bg-brand-accent px-3 py-2 rounded-lg text-xs font-bold text-brand-dark cursor-pointer transition-colors"
        >
          <Pencil className="size-3.5" />
          {isEditing ? "Cancelar" : "Editar"}
        </Button>
        <Button
          name="Eliminar"
          onClick={onDelete}
          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-red-500 hover:bg-red-600 px-3 py-2 rounded-lg text-xs font-bold text-white cursor-pointer transition-colors"
        >
          <Trash2 className="size-3.5" />
          Eliminar
        </Button>
      </div>
    </div>
  );
}

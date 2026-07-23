import ImageWithFallback from "@/components/common/ImageWithFallback";

interface PropsProfile {
  avatar?: string | null;
  name: string;
  role?: string;
  label: string; // Creado por | Tecnico
}

export default function UserProfile({
  avatar,
  name,
  role,
  label,
}: PropsProfile) {
  const roleLabel: Record<string, string> = {
    owner: "Propietario",
    jefe: "Jefe",
    tecnico: "Tecnico",
  };

  return (
    <div className="flex items-center gap-2 min-w-0">
      {/* Avatar con fallback al default de GOSYT */}
      <ImageWithFallback
        src={avatar ?? undefined}
        alt={name}
        fallbackSrc="/avatarsinperfil.jpg"
        className="w-8 h-8 rounded-full object-cover shrink-0 border border-brand-border"
      />
      <div className="min-w-0">
        {/* Etiqueta de rol contextual */}
        <p className="text-[10px] text-brand-text uppercase tracking-wide leading-none mb-0.5">
          {label}
        </p>
        {/* Nombre completo — truncado si es muy largo */}
        <p className="text-xs font-semibold text-brand-text-muted truncate">
          {name}
        </p>
        {/* Cargo */}
        {role && (
          <p className="text-[10px] text-brand-text">
            {roleLabel[role] ?? role}
          </p>
        )}
      </div>
    </div>
  );
}

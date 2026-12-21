import { Search, X } from "lucide-react";

interface FilteredSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function FilteredSearch({
  value,
  onChange,
  placeholder = "Buscar por nombre, cargo, correo o teléfono...",
}: FilteredSearchProps) {
  return (
    <div className="w-full text-brand-text flex flex-col sm:flex-row sm:items-center gap-3 bg-brand-card border border-brand-border shadow-xs p-3.5 sm:p-4 rounded-2xl">
      <label
        htmlFor="buscar"
        className="text-sm font-semibold text-brand-text-muted whitespace-nowrap flex items-center gap-2"
      >
        <Search className="size-4 text-brand" />
        Buscar personal
      </label>

      <div className="relative w-full sm:flex-1">
        <input
          id="buscar"
          name="buscar"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full text-sm text-brand-text bg-brand-bg border border-brand-border py-2.5 pl-3.5 pr-9 rounded-xl focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Limpiar búsqueda"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-brand-text-muted hover:text-brand-text hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}

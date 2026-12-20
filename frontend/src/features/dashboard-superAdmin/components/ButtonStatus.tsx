interface FilterPillProps {
    label: string;
    count: number;
    active: boolean;
    onClick: () => void;
}

export default function ButtonStatus({ label, count, active, onClick }: FilterPillProps) {
    return (
        <button
            onClick={onClick}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-300 ${
                active
                    ? "bg-brand text-white shadow-sm hover:bg-brand-light"
                    : "border border-gray-200 bg-white text-brand-text-muted hover:border-brand hover:text-brand-text"
            }`}
        >
            {label}
            <span
                className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    active ? "bg-white/20 text-white" : "bg-gray-100 text-brand-text-muted"
                }`}
            >
                {count}
            </span>
        </button>
    );
}

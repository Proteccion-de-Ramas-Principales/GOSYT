import type { LucideIcon } from "lucide-react";

type MetricTone = "brand" | "success" | "pending" | "error";

interface MetricCardProps {
    value: number | string;
    label: string;
    icon: LucideIcon;
    tone?: MetricTone;
    sub?: string;
}

const toneStyles: Record<MetricTone, string> = {
    brand: "bg-brand/10 text-brand",
    success: "bg-success/10 text-success",
    pending: "bg-brand-pending/10 text-brand-pending",
    error: "bg-brand-error/10 text-brand-error",
};

export default function MetricCard({ value, label, icon: Icon, tone = "brand", sub }: MetricCardProps) {
    return (
        <div className="bg-brand-card border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-elegant transition-all duration-300">
            <div className="flex items-center gap-3">
                <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}>
                    <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                    <p className="text-2xl font-bold text-brand-text leading-none">{value}</p>
                    <p className="mt-1 truncate text-sm font-medium text-brand-text-muted">{label}</p>
                </div>
            </div>
            {sub && <p className="mt-3 text-xs text-brand-text-muted">{sub}</p>}
        </div>
    );
}

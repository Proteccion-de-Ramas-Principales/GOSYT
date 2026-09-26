import { useState } from "react";
import Button from "./ButtonStatus";

export interface DemoRequestItem {
    id?: string | number;
    name: string;
    company?: string;
    email: string;
    phoneNumber?: string;
    codeCountry?: string;
    status: "Pendiente" | "Aprobado" | "Rechazado";
    isRegistered?: boolean;
}

interface PropsDemoRequest {
    dataDemo: DemoRequestItem[];
}

export default function DemoRequest({ dataDemo = [] }: PropsDemoRequest) {
    const [filtro, setFiltro] = useState<"Pendiente" | "Aprobado" | "Rechazado">(
        "Pendiente",
    );

    return (
        <div className="glass border border-white/50 rounded-2xl p-4 shadow-sm">
            <div className="bg-brand-card font-bold border border-gray-100 shadow-sm p-2 rounded-2xl flex flex-col justify-center items-center  max-w-sm">
                <div className="flex flex-col justify-center items-center mb-5">
                    <h2 className="text-accent mb-3">Solicitudes Demo </h2>
                    <div className="flex gap-4">
                        <Button
                            text="Aprobadas"
                            color={filtro === "Aprobado" ? "bg-brand" : "bg-gray-400"}
                            onClick={() => setFiltro("Aprobado")}
                        />
                        <Button
                            text="Pendientes"
                            color={filtro === "Pendiente" ? "bg-brand" : "bg-gray-400"}
                            onClick={() => setFiltro("Pendiente")}
                        />
                        <Button
                            text="Rechazadas"
                            color={filtro === "Rechazado" ? "bg-brand" : "bg-gray-400"}
                            onClick={() => setFiltro("Rechazado")}
                        />
                    </div>
                </div>
                <div className="w-full flex flex-col gap-1">
                    {dataDemo
                        ?.filter((data) => data.status === filtro)
                        .map((data) => (
                            <div
                                className="bg-brand-card border flex justify-between border-gray-200 w-full h-full py-2 px-4 rounded-2xl shadow-sm hover:shadow-elegant hover:translate-y-0.3 transition-all duration-300"
                                key={data.id || data.email}
                            >
                                <p className="">{data.company}</p>
                                <button className="rounded-lg bg-brand py-1 px-2 text-white text-xs font-semibold hover:bg-brand-light transition-all duration-300 cursor-pointer">
                                    Ver detalle
                                </button>
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
}

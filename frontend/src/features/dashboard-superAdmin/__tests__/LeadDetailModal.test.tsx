import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LeadDetailModal, { type LeadDetail } from "../components/LeadDetailModal";

describe("LeadDetailModal — Subsanación y rechazo con motivo", () => {
    const baseLead: LeadDetail = {
        id: "lead-1",
        name: "Ana Gómez",
        company: "Industrias Norte",
        email: "ana@norte.com",
        phoneNumber: "3115550101",
        codeCountry: "+57",
        status: "Pendiente",
        isRegistered: false,
    };

    it("muestra el botón Corregir cuando el lead está Pendiente y dispara onRequestCorrection", () => {
        const onRequestCorrection = vi.fn();
        render(
            <LeadDetailModal
                lead={baseLead}
                isOpen={true}
                onClose={vi.fn()}
                onApprove={vi.fn()}
                onReject={vi.fn()}
                onDelete={vi.fn()}
                onRequestCorrection={onRequestCorrection}
            />
        );

        const btn = screen.getByRole("button", { name: /corregir/i });
        fireEvent.click(btn);
        expect(onRequestCorrection).toHaveBeenCalledWith(baseLead);
    });

    it("muestra la observación solicitada y el enlace del documento adjunto", () => {
        render(
            <LeadDetailModal
                lead={{
                    ...baseLead,
                    correctionRequired: true,
                    correctionComment: "Falta adjuntar certificado RUT",
                    correctionDocumentUrl: "https://res.cloudinary.com/demo/rut.pdf",
                }}
                isOpen={true}
                onClose={vi.fn()}
                onApprove={vi.fn()}
                onReject={vi.fn()}
                onDelete={vi.fn()}
            />
        );

        expect(screen.getByText("Falta adjuntar certificado RUT")).toBeInTheDocument();
        const docLink = screen.getByRole("link", { name: /ver documento subido/i });
        expect(docLink).toHaveAttribute("href", "https://res.cloudinary.com/demo/rut.pdf");
    });

    it("muestra el motivo de rechazo y el botón Eliminar cuando el lead está Rechazado", () => {
        render(
            <LeadDetailModal
                lead={{
                    ...baseLead,
                    status: "Rechazado",
                    rejectionReason: "Datos de contacto falsos",
                }}
                isOpen={true}
                onClose={vi.fn()}
                onApprove={vi.fn()}
                onReject={vi.fn()}
                onDelete={vi.fn()}
            />
        );

        expect(screen.getByText("Datos de contacto falsos")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /eliminar/i })).toBeInTheDocument();
    });
});

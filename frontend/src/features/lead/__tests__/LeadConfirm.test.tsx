import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LeadConfirm from "../components/LeadConfirm";

const handleVerifyMock = vi.fn();
const handleResendMock = vi.fn();

vi.mock("../hooks/useLead", () => ({
    useLead: () => ({
        handleVerify: handleVerifyMock,
        handleResendVerifiCode: handleResendMock,
        loading: false,
    }),
}));

vi.mock("@/services/alert", () => ({
    showSuccessToast: vi.fn(),
    showErrorToast: vi.fn(),
}));

describe("LeadConfirm — Pegar código y enviar con Enter", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.setItem("lead_email", "cliente@empresa.com");
        handleVerifyMock.mockResolvedValue({ success: true, message: "Verificado" });
    });

    it("pega un código de 6 dígitos incluso con espacios y habilita Enviar", () => {
        render(
            <LeadConfirm isOpen={true} onClose={vi.fn()} onCleanForm={vi.fn()} />
        );

        const inputs = screen.getAllByRole("textbox");
        fireEvent.paste(inputs[0], {
            clipboardData: { getData: () => "123 456" },
        });

        expect((inputs[0] as HTMLInputElement).value).toBe("1");
        expect((inputs[5] as HTMLInputElement).value).toBe("6");
        expect(screen.getByRole("button", { name: /^enviar$/i })).not.toBeDisabled();
    });

    it("al enviar el formulario dispara handleVerify y NO cierra por Click aquí", async () => {
        const onClose = vi.fn();
        const onCleanForm = vi.fn();

        render(
            <LeadConfirm isOpen={true} onClose={onClose} onCleanForm={onCleanForm} />
        );

        const inputs = screen.getAllByRole("textbox");
        fireEvent.paste(inputs[0], {
            clipboardData: { getData: () => "654321" },
        });

        const form = inputs[0].closest("form")!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(handleVerifyMock).toHaveBeenCalledWith({
                email: "cliente@empresa.com",
                verificationCode: "654321",
            });
        });
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onCleanForm).toHaveBeenCalledTimes(1);
    });
});

import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import DestroyCompanyModal from "../components/DestroyCompanyModal";

const mockDestroyMutate = vi.fn().mockResolvedValue({
  message: "Empresa eliminada",
  summary: { warnings: [] },
});

vi.mock("../hooks/TanStack-Query/useDestroyCompanyMutation", () => ({
  useDestroyCompanyMutation: () => ({
    mutateAsync: mockDestroyMutate,
    isPending: false,
  }),
}));

describe("DestroyCompanyModal — MVP-F12 Sub-fase D", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("mantiene el botón deshabilitado hasta escribir el nombre exacto de la empresa", () => {
    render(
      <DestroyCompanyModal
        companyId={14}
        companyName="Taller Norte SAS"
        usersCount={3}
        ordersCount={5}
        isOpen={true}
        onClose={vi.fn()}
        onDestroyed={vi.fn()}
      />
    );

    const submitBtn = screen.getByRole("button", {
      name: /Eliminar empresa definitivamente/i,
    });
    expect(submitBtn).toBeDisabled();

    const confirmInput = screen.getByPlaceholderText("Taller Norte SAS");
    fireEvent.change(confirmInput, { target: { value: "Taller Norte" } });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(confirmInput, { target: { value: "Taller Norte SAS" } });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);
    expect(mockDestroyMutate).toHaveBeenCalledWith({
      companyId: 14,
      confirmName: "Taller Norte SAS",
      reason: undefined,
    });
  });
});

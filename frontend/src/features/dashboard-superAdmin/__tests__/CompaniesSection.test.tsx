import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CompaniesSection from "../components/CompaniesSection";

const mockUseCompaniesQuery = vi.fn();

vi.mock("../hooks/TanStack-Query/useSuperAdminCompaniesQuery", () => ({
  useSuperAdminCompaniesQuery: (...args: unknown[]) =>
    mockUseCompaniesQuery(...args),
}));

describe("CompaniesSection — MVP-F12 Sub-fase A", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra listado de empresas y dispara onSelectCompany al hacer clic en Ver detalle", () => {
    const onSelect = vi.fn();
    mockUseCompaniesQuery.mockReturnValue({
      data: {
        companies: [
          {
            id: 7,
            companyName: "Ingeniería Andina SAS",
            isActive: true,
            trialExpiresAt: null,
            createdAt: "2026-11-01T10:00:00Z",
            usersCount: 5,
            ordersCount: 14,
            subscription: {
              id: 2,
              status: "active",
              expiresAt: "2026-12-31T23:59:59Z",
              plan: { id: 3, name: "intermediate", priceMonthly: 60, maxUsers: 20 },
            },
          },
        ],
        pagination: { total: 1, page: 1, limit: 12, totalPages: 1 },
      },
      isPending: false,
      isFetching: false,
      isError: false,
      error: null,
    });

    render(<CompaniesSection onSelectCompany={onSelect} />);

    expect(screen.getAllByText("Ingeniería Andina SAS").length).toBeGreaterThan(0);
    const detailBtn = screen.getByRole("button", { name: /Ver detalle/i });
    fireEvent.click(detailBtn);
    expect(onSelect).toHaveBeenCalledWith(7);
  });

  it("muestra estado vacío cuando no hay empresas", () => {
    mockUseCompaniesQuery.mockReturnValue({
      data: {
        companies: [],
        pagination: { total: 0, page: 1, limit: 12, totalPages: 1 },
      },
      isPending: false,
      isFetching: false,
      isError: false,
      error: null,
    });

    render(<CompaniesSection onSelectCompany={vi.fn()} />);
    expect(screen.getByText("No se encontraron empresas")).toBeInTheDocument();
  });
});

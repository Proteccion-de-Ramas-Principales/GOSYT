import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CompanyDetailModal from "../components/CompanyDetailModal";

const mockMutatePlan = vi.fn().mockResolvedValue("Plan actualizado");
const mockMutateStatus = vi.fn().mockResolvedValue("Estado actualizado");

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => ({
    user: { id: 1, role: "superadmin", companyId: 1 },
  }),
}));

vi.mock("../hooks/TanStack-Query/useSuperAdminCompanyDetailQuery", () => ({
  useSuperAdminCompanyDetailQuery: () => ({
    data: {
      company: {
        id: 12,
        companyName: "Cliente Demo SAS",
        isActive: true,
        trialExpiresAt: null,
        createdAt: "2026-11-01T10:00:00Z",
      },
      owner: {
        id: 5,
        firstName: "Carlos",
        firstLastName: "Pérez",
        email: "carlos@demo.com",
        isActive: true,
      },
      subscription: {
        id: 8,
        status: "trial",
        expiresAt: "2026-12-20T00:00:00Z",
        plan: { id: 1, name: "demo", priceMonthly: 0, maxUsers: 8 },
      },
      usersSummary: {
        total: 3,
        active: 3,
        inactive: 0,
        byRole: { owner: 1, jefe: 1, tecnico: 1 },
      },
      users: [],
      ordersSummary: { total: 4, byStatus: { completada: 2, en_progreso: 2 } },
      recentPayments: [],
    },
    isPending: false,
    isError: false,
    error: null,
  }),
}));

vi.mock("../hooks/TanStack-Query/useUpdateCompanyPlanMutation", () => ({
  useUpdateCompanyPlanMutation: () => ({
    mutateAsync: mockMutatePlan,
    isPending: false,
  }),
}));

vi.mock("../hooks/TanStack-Query/useToggleCompanyStatusMutation", () => ({
  useToggleCompanyStatusMutation: () => ({
    mutateAsync: mockMutateStatus,
    isPending: false,
  }),
}));

vi.mock("../hooks/TanStack-Query/useDestroyCompanyMutation", () => ({
  useDestroyCompanyMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

describe("CompanyDetailModal — MVP-F12 Sub-fase B", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("permite asignar plan manual y extender días desde el formulario", () => {
    render(
      <CompanyDetailModal companyId={12} isOpen={true} onClose={vi.fn()} />
    );

    fireEvent.change(screen.getByLabelText("Plan"), {
      target: { value: "intermediate" },
    });
    fireEvent.change(screen.getByLabelText("Estado suscripción"), {
      target: { value: "active" },
    });
    fireEvent.change(screen.getByPlaceholderText("Ej. 30"), {
      target: { value: "30" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Guardar cambios/i }));

    expect(mockMutatePlan).toHaveBeenCalledWith({
      companyId: 12,
      payload: {
        planName: "intermediate",
        status: "active",
        extendDays: 30,
      },
    });
  });

  it("muestra botón Suspender empresa cuando no es la propia empresa", () => {
    render(
      <CompanyDetailModal companyId={12} isOpen={true} onClose={vi.fn()} />
    );

    expect(
      screen.getByRole("button", { name: /Suspender empresa/i })
    ).toBeInTheDocument();
  });
});

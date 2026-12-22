import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import OnboardingGuideModal, {
  getOnboardingStorageKey,
} from "../components/OnboardingGuideModal";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("OnboardingGuideModal — Guía de inicio rápido", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("muestra pasos administrativos para owner/jefe y navega al módulo al hacer clic", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <OnboardingGuideModal
          userId={7}
          userRole="owner"
          userName="Stiven"
          onClose={onClose}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("¡Bienvenido a GOSYT, Stiven!")).toBeInTheDocument();
    expect(screen.getByText("1. Registra a tu equipo")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ir a cargar personal/i }));

    expect(localStorage.getItem(getOnboardingStorageKey(7))).toBe("true");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard/created-empleado");
  });

  it("muestra pasos operativos para técnico sin mostrar pasos de administración", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <OnboardingGuideModal
          userId={12}
          userRole="tecnico"
          userName="Carlos"
          onClose={onClose}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("1. Revisa tus órdenes asignadas")).toBeInTheDocument();
    expect(screen.queryByText("1. Registra a tu equipo")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /entendido, no volver a mostrar/i })
    );
    expect(localStorage.getItem(getOnboardingStorageKey(12))).toBe("true");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import WorkOrderDetailModal from "../components/detail/WorkOrderDetailModal";
import type { WorkOrder } from "../types/workOrder.types";

// Mock de useAuth con valor modificable
const mockAuthUser = {
  id: 1,
  role: "owner",
  firstName: "Admin",
  firstLastName: "Demo",
};

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => ({
    user: mockAuthUser,
    employees: [],
  }),
}));

// Mock de features
const mockFeaturesState: Record<string, boolean> = {
  CHAT: false,
  PHOTOS: false,
  MATERIALS: false,
  EXPENSES: false,
  ATTENDANCE: false,
};

vi.mock("@/config/features", () => ({
  isFeatureEnabled: (feature: string) => Boolean(mockFeaturesState[feature]),
}));

vi.mock("@/features/work-orders/hooks/useOrderChat", () => ({
  useOrderChat: () => ({
    messages: [],
    isLoading: false,
    isSending: false,
    sendMessage: vi.fn(),
    reloadMessages: vi.fn(),
    typingUsers: [],
    sendTyping: vi.fn(),
    markAsRead: vi.fn(),
  }),
}));

vi.mock("../hooks/TanStack-Query/useChatMessageQuery", () => ({
  useChatMessagesQuery: () => ({
    data: [],
    isLoading: false,
  }),
}));

vi.mock("../hooks/TanStack-Query/useOrderEvidences", () => ({
  useOrderEvidencesQuery: () => ({
    data: { evidences: [] },
    isLoading: false,
  }),
  useUploadEvidencesMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteEvidenceMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

const mockOrder: WorkOrder = {
  id: 101,
  numeroOrden: "ORD-2026-1001",
  titulo: "Revisión Eléctrica Principal",
  descripcion: "Mantenimiento al tablero general de control",
  estado: "en_progreso",
  prioridad: "alta",
  companyId: 1,
  creadoPorId: 1,
  tecnicoIds: [2],
  fechaLimite: "2026-10-30T18:00:00Z",
  createdAt: "2026-10-20T08:00:00Z",
  updatedAt: "2026-10-20T08:00:00Z",
  creadoPor: {
    id: 1,
    firstName: "Carlos",
    firstLastName: "Mendoza",
    avatar: null,
    role: "owner",
  },
  tecnicos: [
    {
      id: 2,
      firstName: "Luis",
      firstLastName: "Gómez",
      avatar: null,
      role: "tecnico",
    },
  ],
  evidencias: [],
};

describe("🧪 MVP-F3 Frontend: WorkOrderDetailModal (Detalle Modular)", () => {
  beforeEach(() => {
    mockAuthUser.role = "owner";
    mockFeaturesState.CHAT = false;
    mockFeaturesState.PHOTOS = false;
    mockFeaturesState.MATERIALS = false;
    mockFeaturesState.EXPENSES = false;
  });

  it("TEST-FE-01: Renderiza correctamente los datos y badges del modal", () => {
    // Arrange & Act
    render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={vi.fn()}
        onManageTechnicians={vi.fn()}
      />,
    );

    // Assert: Número de orden y título en el modal
    expect(
      screen.getByText(/ORD-2026-1001 — Revisión Eléctrica Principal/i),
    ).toBeInTheDocument();

    // Assert: Descripción
    expect(
      screen.getByText("Mantenimiento al tablero general de control"),
    ).toBeInTheDocument();

    // Assert: Badges
    expect(screen.getByText("En progreso")).toBeInTheDocument();
    expect(screen.getByText("Alta")).toBeInTheDocument();

    // Assert: Creador y técnico asignado
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument();
    expect(screen.getByText("Luis Gómez")).toBeInTheDocument();
  });

  it("TEST-FE-02: Oculta la barra de pestañas en desarrollo si solo existe el resumen", () => {
    // Arrange: features en false por defecto
    render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={vi.fn()}
        onManageTechnicians={vi.fn()}
      />,
    );

    // Assert: No deben existir botones de tabs para Chat ni Evidencias
    expect(screen.queryByText("Chat en Vivo")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Evidencias Fotográficas"),
    ).not.toBeInTheDocument();
  });

  it("TEST-FE-03: Muestra pestañas de módulos habilitados por Feature Flags y permite navegar", () => {
    // Arrange: activamos CHAT y PHOTOS
    mockFeaturesState.CHAT = true;
    mockFeaturesState.PHOTOS = true;

    // Act
    render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={vi.fn()}
        onManageTechnicians={vi.fn()}
      />,
    );

    // Assert: Pestañas visibles
    const chatTabButton = screen.getByText("Chat en Vivo");
    const photosTabButton = screen.getByText("Evidencias Fotográficas");
    expect(chatTabButton).toBeInTheDocument();
    expect(photosTabButton).toBeInTheDocument();

    // Act: Clic en pestaña Chat
    fireEvent.click(chatTabButton);

    // Assert: Canal de chat activo
    expect(screen.getByText(/Canal de Obra/i)).toBeInTheDocument();
  });

  it("TEST-FE-04: Muestra 'Gestionar técnicos' para rol owner y lo oculta para técnico", () => {
    // Caso A: Como Owner
    mockAuthUser.role = "owner";
    const { unmount } = render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={vi.fn()}
        onManageTechnicians={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /gestionar técnicos/i }),
    ).toBeInTheDocument();

    unmount();

    // Caso B: Como Técnico
    mockAuthUser.role = "tecnico";
    render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={vi.fn()}
        onManageTechnicians={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /gestionar técnicos/i }),
    ).not.toBeInTheDocument();
  });

  it("TEST-FE-05: Ejecuta onClose al hacer clic en el botón de cerrar", () => {
    const handleClose = vi.fn();

    render(
      <WorkOrderDetailModal
        order={mockOrder}
        onClose={handleClose}
        onManageTechnicians={vi.fn()}
      />,
    );

    // El modal tiene el botón "X" (Cerrar modal) y el botón inferior "Cerrar"
    const footerCloseButton = screen.getByRole("button", { name: /^cerrar$/i });
    fireEvent.click(footerCloseButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});

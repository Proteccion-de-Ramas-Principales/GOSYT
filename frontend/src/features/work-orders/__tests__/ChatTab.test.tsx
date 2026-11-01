import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ChatTab from "../components/detail/tabs/ChatTab";
import type { WorkOrder } from "../types/workOrder.types";
import type { ChatMessage } from "../types/chat.types";

const mockSendMessage = vi.fn();
const mockSendTyping = vi.fn();
const mockMarkAsRead = vi.fn();
let mockMessages: ChatMessage[] = [];
let mockIsLoading = false;
let mockIsSending = false;
let mockTypingUsers: string[] = [];

vi.mock("@/features/work-orders/hooks/useOrderChat", () => ({
  useOrderChat: () => ({
    messages: mockMessages,
    isLoading: mockIsLoading,
    isSending: mockIsSending,
    sendMessage: mockSendMessage,
    reloadMessages: vi.fn(),
    typingUsers: mockTypingUsers,
    sendTyping: mockSendTyping,
    markAsRead: mockMarkAsRead,
  }),
}));

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => ({
    user: { id: 1, firstName: "Admin", firstLastName: "Demo", role: "owner" },
  }),
}));

const mockOrder: WorkOrder = {
  id: 14,
  numeroOrden: "ORD-2026-7942",
  titulo: "Reparación muro drywall",
  descripcion: "local 223",
  estado: "asignada",
  prioridad: "media",
  companyId: 1,
  creadoPorId: 1,
  liderId: 18,
  tecnicoIds: [18, 20],
  fechaLimite: null,
  createdAt: "2026-10-28T11:00:00Z",
  updatedAt: "2026-10-28T11:00:00Z",
  creadoPor: { id: 1, firstName: "Admin", firstLastName: "Demo", role: "owner" },
  tecnicos: [
    { id: 18, firstName: "Dabinson", firstLastName: "Felix", role: "tecnico" },
    { id: 20, firstName: "Arleth", firstLastName: "Felix", role: "tecnico" },
  ],
  evidencias: [],
};

describe("🧪 MVP-F6 Frontend: ChatTab (Chat en Tiempo Real por Orden)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMessages = [];
    mockIsLoading = false;
    mockIsSending = false;
  });

  it("TEST-FE-F6-01: Muestra estado vacío cuando la orden aún no tiene mensajes", () => {
    render(<ChatTab order={mockOrder} />);

    expect(screen.getByText("Canal de Obra · ORD-2026-7942")).toBeInTheDocument();
    expect(screen.getByText("Sin mensajes todavía")).toBeInTheDocument();
    expect(
      screen.getByText(/Sé el primero en reportar un avance/i)
    ).toBeInTheDocument();
  });

  it("TEST-FE-F6-02: Renderiza mensajes diferenciando al líder con insignia y corona", () => {
    mockMessages = [
      {
        _id: "m1",
        orderId: 14,
        companyId: 1,
        userId: 18, // Es el Líder (order.liderId === 18)
        userName: "Dabinson Felix",
        userRole: "tecnico",
        userAvatar: null,
        text: "Muro empastado en el local 223",
        createdAt: "2026-10-29T10:00:00Z",
        updatedAt: "2026-10-29T10:00:00Z",
      },
      {
        _id: "m2",
        orderId: 14,
        companyId: 1,
        userId: 1, // Soy yo (user.id === 1)
        userName: "Admin Demo",
        userRole: "owner",
        userAvatar: null,
        text: "Recibido, procedan con la pintura",
        createdAt: "2026-10-29T10:05:00Z",
        updatedAt: "2026-10-29T10:05:00Z",
      },
    ];

    render(<ChatTab order={mockOrder} />);

    // Mensaje de Dabinson (Líder)
    expect(screen.getByText("Dabinson Felix")).toBeInTheDocument();
    expect(screen.getByText("Muro empastado en el local 223")).toBeInTheDocument();
    expect(screen.getByText("Líder")).toBeInTheDocument();

    // Mensaje propio
    expect(
      screen.getByText("Recibido, procedan con la pintura")
    ).toBeInTheDocument();
  });

  it("TEST-FE-F6-03: Permite escribir y enviar mensaje mediante submit del formulario", async () => {
    render(<ChatTab order={mockOrder} />);

    const input = screen.getByPlaceholderText(/Escribe un mensaje.../i);
    const submitBtn = screen.getByRole("button", { name: /enviar mensaje/i });

    // Escribir texto
    fireEvent.change(input, { target: { value: "Revisando acabados" } });
    expect(input).toHaveValue("Revisando acabados");

    // Enviar
    fireEvent.click(submitBtn);

    expect(mockSendMessage).toHaveBeenCalledWith("Revisando acabados");
    // Se limpia el input
    expect(input).toHaveValue("");
  });

  it("TEST-FE-F6-04: Envía mensaje al presionar Enter en el textarea", () => {
    render(<ChatTab order={mockOrder} />);

    const input = screen.getByPlaceholderText(/Escribe un mensaje.../i);

    fireEvent.change(input, { target: { value: "Mensaje con Enter" } });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: false });

    expect(mockSendMessage).toHaveBeenCalledWith("Mensaje con Enter");
    expect(input).toHaveValue("");
  });

  it("TEST-FE-F6-05: Muestra indicador de escribiendo y marcas de estado", () => {
    mockTypingUsers = ["Dabinson Felix"];
    mockMessages = [
      {
        _id: "m-1",
        orderId: 14,
        companyId: 1,
        userId: 1, // Autor es el usuario actual
        userName: "Admin Demo",
        userRole: "owner",
        userAvatar: null,
        text: "Mensaje leído por el equipo",
        readBy: [1, 18], // Visto por otro usuario (18)
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    render(<ChatTab order={mockOrder} />);

    // Verifica que se muestra el indicador de escribiendo
    expect(screen.getByText(/Dabinson Felix/i)).toBeInTheDocument();
    expect(screen.getByText(/está escribiendo/i)).toBeInTheDocument();

    // Verifica que se muestra el mensaje y el separador Hoy
    expect(screen.getByText("Mensaje leído por el equipo")).toBeInTheDocument();
    expect(screen.getByText("Hoy")).toBeInTheDocument();
  });
});


import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FeedbackSection from "../components/FeedbackSection";

const mutateReplyMock = vi.fn();
const mutateDeleteMock = vi.fn();

const mockFeedbackItems = [
  {
    id: "fb-1",
    companyId: 3,
    companyName: "Maderas S.A.S.",
    userId: 10,
    userName: "Carlos Ruiz",
    userEmail: "carlos@maderas.com",
    category: "nueva_funcion",
    subject: "Exportar órdenes a PDF",
    message: "Nos ayudaría descargar un resumen en PDF por orden.",
    status: "pendiente",
    messages: [
      {
        senderRole: "client",
        senderName: "Carlos Ruiz",
        message: "Nos ayudaría descargar un resumen en PDF por orden.",
        createdAt: "2026-12-22T12:00:00.000Z",
      },
    ],
    unreadByClient: false,
    unreadBySuperAdmin: true,
    superAdminReply: null,
    repliedAt: null,
    createdAt: "2026-12-22T12:00:00.000Z",
  },
];

vi.mock("../hooks/TanStack-Query/useSuperAdminFeedback", () => ({
  useSuperAdminFeedbackQuery: () => ({
    data: mockFeedbackItems,
    isPending: false,
    isError: false,
    error: null,
  }),
  useReplyFeedbackMutation: () => ({
    mutateAsync: mutateReplyMock,
    isPending: false,
  }),
  useDeleteFeedbackMutation: () => ({
    mutateAsync: mutateDeleteMock,
    isPending: false,
  }),
}));

describe("FeedbackSection — Buzón SuperAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el listado de feedback con empresa, asunto y categoría", () => {
    render(<FeedbackSection />);

    expect(screen.getByText(/Buzón de Feedback \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText("Exportar órdenes a PDF")).toBeInTheDocument();
    expect(screen.getByText(/Maderas S.A.S\./i)).toBeInTheDocument();
    expect(
      screen.getByText("Nueva función", { selector: "span" }),
    ).toBeInTheDocument();
  });

  it("abre el modal de respuesta al hacer clic en Responder", () => {
    render(<FeedbackSection />);

    fireEvent.click(screen.getByRole("button", { name: /responder/i }));

    expect(
      screen.getByText("Gestionar y Responder Feedback"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /guardar y enviar correo/i }),
    ).toBeInTheDocument();
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi} from "vitest";
import { MemoryRouter } from "react-router-dom";
import { getOrderSla } from "@/features/work-orders/utils/sla";
import WorkOrderSlaBadge from "@/features/work-orders/components/WorkOrderSlaBadge";
import HeaderDashboard from "@/features/dashboard/components/HeaderDashboard";

// Mock de AuthContext
const mockNotifications = [
  {
    id: 101,
    title: "Nueva Orden Asignada",
    message: "Te han asignado la orden ORD-2026-001",
    date: new Date().toISOString(),
    isRead: false,
    link: "/dashboard/work-orders",
  },
  {
    id: 102,
    title: "Alerta de Vencimiento",
    message: "La orden ORD-2026-002 está próxima a vencer",
    date: new Date().toISOString(),
    isRead: true,
    link: "/dashboard/work-orders",
  },
];

const mockAuthValue = {
  user: { id: 1, role: "owner", firstName: "Admin", firstLastName: "Demo" },
  logout: vi.fn(),
  notificationCount: 1,
  notifications: mockNotifications,
  clearNotifications: vi.fn(),
  setInitialNotifications: vi.fn(),
  markNotificationAsRead: vi.fn(),
};

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => mockAuthValue,
}));

// Mock de Notifications API
vi.mock("@/features/notifications/api/useNotificationsApi", () => ({
  useNotificationsApi: () => ({
    loading: false,
    getMyNotifications: vi.fn().mockResolvedValue(mockNotifications),
    markAsRead: vi.fn().mockResolvedValue({ success: true }),
    markAllAsRead: vi.fn().mockResolvedValue({ success: true }),
    clearAllNotifications: vi.fn().mockResolvedValue({ success: true }),
  }),
}));

describe("🧪 MVP-F4 Frontend: Alertas de Vencimiento y Notificaciones", () => {
  const fixedNow = new Date("2026-10-22T12:00:00.000Z");

  describe("Cálculo de SLA (getOrderSla)", () => {
    it("TEST-FE-F4-01: Clasifica correctamente vencida, por vencer y en tiempo", () => {
      // 1. Vencida
      const expired = getOrderSla("2026-10-21T12:00:00.000Z", "en_progreso", fixedNow);
      expect(expired.status).toBe("vencida");
      expect(expired.isOverdue).toBe(true);
      expect(expired.label).toContain("Vencida");

      // 2. Por vencer (< 24h)
      const dueSoon = getOrderSla("2026-10-22T18:00:00.000Z", "pendiente", fixedNow);
      expect(dueSoon.status).toBe("por_vencer");
      expect(dueSoon.isDueSoon).toBe(true);
      expect(dueSoon.label).toBe("Vence hoy (6h)");

      // 3. En tiempo (> 24h)
      const onTime = getOrderSla("2026-10-26T12:00:00.000Z", "asignada", fixedNow);
      expect(onTime.status).toBe("en_tiempo");
      expect(onTime.label).toBe("4d restantes");

      // 4. Completada (sin SLA activo)
      const completed = getOrderSla("2026-10-20T12:00:00.000Z", "completada", fixedNow);
      expect(completed.status).toBe("completada");

      // 5. Plazo para el mismo día ("2026-10-22" o "2026-10-22T00:00:00.000Z") -> "Vence hoy (Xh)", NUNCA "Vencida"
      const sameDay = getOrderSla("2026-10-22", "pendiente", fixedNow);
      expect(sameDay.status).toBe("por_vencer");
      expect(sameDay.isOverdue).toBe(false);
      expect(sameDay.isDueSoon).toBe(true);
      expect(sameDay.label).toMatch(/^Vence hoy \(\d+h\)$/);

      const sameDayIso = getOrderSla("2026-10-22T00:00:00.000Z", "pendiente", fixedNow);
      expect(sameDayIso.status).toBe("por_vencer");
      expect(sameDayIso.isOverdue).toBe(false);
      expect(sameDayIso.label).toMatch(/^Vence hoy \(\d+h\)$/);
    });
  });

  describe("Componente WorkOrderSlaBadge", () => {
    it("TEST-FE-F4-02: Renderiza badge crítico para órdenes vencidas", () => {
      // Pasada hace 2 días relativo a hoy
      const pastDate = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
      render(<WorkOrderSlaBadge fechaLimite={pastDate} estado="en_progreso" />);

      const badge = screen.getByRole("status");
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveTextContent(/vencida/i);
    });

    it("TEST-FE-F4-03: Renderiza badge de alerta ámbar para órdenes por vencer", () => {
      // Vence en 5 horas
      const soonDate = new Date(Date.now() + 5 * 3600 * 1000).toISOString();
      render(<WorkOrderSlaBadge fechaLimite={soonDate} estado="pendiente" />);

      const badge = screen.getByRole("status");
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveTextContent(/vence (en|hoy)/i);
    });

    it("TEST-FE-F4-04: No renderiza badge cuando la orden está completada", () => {
      const pastDate = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
      const { container } = render(
        <WorkOrderSlaBadge fechaLimite={pastDate} estado="completada" />
      );
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe("HeaderDashboard Campana y Notificaciones", () => {
    it("TEST-FE-F4-05: Muestra contador badge y lista de notificaciones en el menú", () => {
      render(
        <MemoryRouter>
          <HeaderDashboard />
        </MemoryRouter>
      );

      // El badge de la campana debe mostrar el count (1 no leída)
      const bellButton = screen.getByLabelText("Ver notificaciones");
      expect(bellButton).toBeInTheDocument();
      expect(screen.getByText("1")).toBeInTheDocument();

      // Abrir dropdown
      fireEvent.click(bellButton);

      // Validar título y elementos
      expect(screen.getByText(/Notificaciones \(2\)/i)).toBeInTheDocument();
      expect(screen.getByText("Nueva Orden Asignada")).toBeInTheDocument();
      expect(screen.getByText("Alerta de Vencimiento")).toBeInTheDocument();
    });
  });
});

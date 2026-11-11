import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import AssignTechnicianForm from "../components/AssignTechnicianForm";
import OverviewTab from "../components/detail/tabs/OverviewTab";
import type { WorkOrder } from "../types/workOrder.types";

const mockEmployees = [
  {
    id: 10,
    firstName: "Andrés",
    firstLastName: "García",
    email: "andres@test.com",
    role: "tecnico",
    avatar: null,
  },
  {
    id: 12,
    firstName: "Beatriz",
    firstLastName: "López",
    email: "beatriz@test.com",
    role: "tecnico",
    avatar: null,
  },
];

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => ({
    employees: mockEmployees,
    user: { id: 1, role: "owner" },
  }),
}));

vi.mock("@/features/employees/hooks/TanStack-Query/useEmployeesQuery", () => ({
  useEmployeesQuery: () => ({
    data: mockEmployees,
    isLoading: false,
  }),
}));

const mockOrder: WorkOrder = {
  id: 101,
  numeroOrden: "ORD-2026-1001",
  titulo: "Revisión Tablero Eléctrico",
  descripcion: "Mantenimiento preventivo",
  estado: "pendiente",
  prioridad: "alta",
  companyId: 1,
  creadoPorId: 1,
  liderId: null,
  tecnicoIds: [],
  fechaLimite: null,
  createdAt: "2026-10-20T08:00:00Z",
  updatedAt: "2026-10-20T08:00:00Z",
  creadoPor: {
    id: 1,
    firstName: "Carlos",
    firstLastName: "Mendoza",
    role: "owner",
  },
  lider: null,
  tecnicos: [],
  evidencias: [],
};

describe("MVP-F5 Frontend: Liderazgo y Permisos", () => {
  it("TEST-FE-F5-01: Renderiza lista de técnicos y el banner de Liderazgo de Orden", () => {
    const onAssignMock = vi.fn();
    const onCancelMock = vi.fn();

    render(
      <AssignTechnicianForm
        order={mockOrder}
        onAssign={onAssignMock}
        onCancel={onCancelMock}
        isAssigning={false}
      />
    );

    // Debe mostrar el banner explicativo de liderazgo
    expect(screen.getByText(/Liderazgo de Orden/i)).toBeInTheDocument();
    expect(screen.getByText("Andrés García")).toBeInTheDocument();
    expect(screen.getByText("Beatriz López")).toBeInTheDocument();
  });

  it("TEST-FE-F5-02: Permite seleccionar técnicos y designar a un líder pasando liderId a onAssign", async () => {
    const onAssignMock = vi.fn();
    const onCancelMock = vi.fn();

    render(
      <AssignTechnicianForm
        order={mockOrder}
        onAssign={onAssignMock}
        onCancel={onCancelMock}
        isAssigning={false}
      />
    );

    // Seleccionamos a Andrés García
    const andresItem = screen.getByText("Andrés García");
    fireEvent.click(andresItem);

    // Debe aparecer el botón "Hacer líder" para Andrés
    const makeLeaderBtn = await screen.findByText("Hacer líder");
    expect(makeLeaderBtn).toBeInTheDocument();

    // Hacemos clic en hacer líder
    fireEvent.click(makeLeaderBtn);

    // Debe cambiar a "Líder asignado"
    expect(screen.getByText("Líder asignado")).toBeInTheDocument();

    // Confirmamos la asignación
    const saveButton = screen.getByRole("button", { name: /Guardar cambios/i });
    fireEvent.click(saveButton);

    expect(onAssignMock).toHaveBeenCalledTimes(1);
    expect(onAssignMock).toHaveBeenCalledWith([10], 10);
  });

  it("TEST-FE-F5-03: OverviewTab resalta con badge al Líder de la Orden y lista al equipo de apoyo", () => {
    const orderWithLeader: WorkOrder = {
      ...mockOrder,
      liderId: 10,
      lider: {
        id: 10,
        firstName: "Andrés",
        firstLastName: "García",
        role: "tecnico",
      },
      tecnicos: [
        {
          id: 10,
          firstName: "Andrés",
          firstLastName: "García",
          role: "tecnico",
        },
        {
          id: 12,
          firstName: "Beatriz",
          firstLastName: "López",
          role: "tecnico",
        },
      ],
    };

    render(
      <OverviewTab
        order={orderWithLeader}
        isOwnerOrJefe={true}
        onClose={vi.fn()}
      />
    );

    // Debe mostrar la etiqueta "Líder asignado"
    expect(screen.getByText("Líder asignado")).toBeInTheDocument();
    expect(screen.getByText("+ 1 técnico de apoyo")).toBeInTheDocument();
  });
});

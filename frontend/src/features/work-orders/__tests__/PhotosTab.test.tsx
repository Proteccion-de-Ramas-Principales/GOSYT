import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PhotosTab from "../components/detail/tabs/PhotosTab";
import type { WorkOrder } from "../types/workOrder.types";

const mockUseAuth = vi.fn();
const mockUploadMutateAsync = vi.fn();
const mockDeleteMutateAsync = vi.fn();

const mockEvidences = [
  {
    id: 1,
    companyId: 10,
    workOrderId: 50,
    uploadedBy: 7,
    uploaderName: "Carlos Ruiz",
    url: "https://cdn.example.com/antes.jpg",
    publicId: "p1",
    tipo: "foto",
    etapa: "antes",
    comentario: "Tablero antes de intervenir",
    evidenceDate: "2026-12-22",
    fileName: "antes.jpg",
    mimeType: "image/jpeg",
    sizeBytes: 1024,
    createdAt: "2026-12-22T09:00:00Z",
  },
  {
    id: 2,
    companyId: 10,
    workOrderId: 50,
    uploadedBy: 1,
    uploaderName: "Stiven Gomez",
    url: "https://cdn.example.com/acta.pdf",
    publicId: "p2",
    tipo: "documento",
    etapa: "acta_vecindad",
    comentario: "Acta de vecindad firmada",
    evidenceDate: "2026-12-22",
    fileName: "acta_vecindad.pdf",
    mimeType: "application/pdf",
    sizeBytes: 2048,
    createdAt: "2026-12-22T08:00:00Z",
  },
  {
    id: 3,
    companyId: 10,
    workOrderId: 50,
    uploadedBy: 7,
    uploaderName: "Carlos Ruiz",
    url: "https://cdn.example.com/avance1.jpg",
    publicId: "p3",
    tipo: "foto",
    etapa: "durante",
    comentario: "Avance diario cableado",
    evidenceDate: "2026-12-22",
    fileName: "avance1.jpg",
    mimeType: "image/jpeg",
    sizeBytes: 1500,
    createdAt: "2026-12-22T14:00:00Z",
  },
];

vi.mock("@/contexts/AuthContexts", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("../hooks/WebSockets/useSocketEvidences", () => ({
  useSocketEvidences: vi.fn(),
}));

vi.mock("../hooks/TanStack-Query/useOrderEvidences", () => ({
  useOrderEvidencesQuery: () => ({
    data: {
      evidences: mockEvidences,
      evidenceSummary: {
        total: 2,
        byEtapa: {
          acta_vecindad: 1,
          antes: 1,
          durante: 0,
          despues: 0,
          general: 0,
        },
        byDay: [{ date: "2026-12-22", count: 2 }],
        byWeek: [{ week: "2026-W52", count: 2 }],
        byMonth: [{ month: "2026-12", count: 2 }],
      },
    },
    isPending: false,
    isError: false,
    error: null,
  }),
  useUploadEvidencesMutation: () => ({
    mutateAsync: mockUploadMutateAsync,
    isPending: false,
  }),
  useDeleteEvidenceMutation: () => ({
    mutateAsync: mockDeleteMutateAsync,
    isPending: false,
  }),
}));

const baseOrder = {
  id: 50,
  numeroOrden: "ORD-2026-0050",
  titulo: "Mantenimiento eléctrico",
} as unknown as WorkOrder;

describe("PhotosTab — MVP-F07 Evidencias, Actas y Avance Temporal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra filtros diarios/semanales/mensuales, explorador de carpetas y comparador Antes vs Después", () => {
    mockUseAuth.mockReturnValue({ user: { id: 1, role: "owner" } });
    render(<PhotosTab order={baseOrder} />);

    expect(screen.getByRole("button", { name: "Hoy (Día)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semanal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mensual" })).toBeInTheDocument();
    expect(screen.getByText(/Explorador de archivos/i)).toBeInTheDocument();

    // Abrir carpeta de Acta de vecindad
    fireEvent.click(screen.getByRole("button", { name: /acta de vecindad/i }));
    expect(screen.getByText("Acta de vecindad firmada")).toBeInTheDocument();

    // Volver a carpetas y abrir carpeta Antes
    fireEvent.click(screen.getByRole("button", { name: /carpetas/i }));
    fireEvent.click(screen.getByRole("button", { name: /1\s*antes/i }));
    expect(screen.getByText("Tablero antes de intervenir")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /antes vs después/i }));
    expect(screen.getByRole("heading", { name: "Antes (1)" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Después (0)" })).toBeInTheDocument();
  });

  it("permite al técnico eliminar solo sus propias evidencias", () => {
    mockUseAuth.mockReturnValue({ user: { id: 7, role: "tecnico" } });
    render(<PhotosTab order={baseOrder} />);

    fireEvent.click(screen.getByRole("button", { name: /vista galería/i }));

    expect(
      screen.getByRole("button", { name: "Eliminar evidencia antes.jpg" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Eliminar evidencia acta_vecindad.pdf" })
    ).not.toBeInTheDocument();
  });

  it("muestra subcarpetas Diarias, Semanales y Mensuales dentro de Durante (avance)", () => {
    mockUseAuth.mockReturnValue({ user: { id: 1, role: "owner" } });
    render(<PhotosTab order={baseOrder} />);

    fireEvent.click(screen.getByRole("button", { name: /durante \(avance\)/i }));
    expect(screen.getByRole("button", { name: "Diarias" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Semanales" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mensuales" })).toBeInTheDocument();
    expect(screen.getByText("Carpeta diaria")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Semanales" }));
    expect(screen.getByText("Carpeta semanal")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mensuales" }));
    expect(screen.getByText("Carpeta mensual")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /2026-12/i }));
    expect(screen.getByText("Avance diario cableado")).toBeInTheDocument();
  });
});

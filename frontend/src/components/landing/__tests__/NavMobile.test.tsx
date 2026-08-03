import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import NavMobile from "@/components/landing/NavMobile";

const links = [
  { label: "Producto", href: "#solucion" },
  { label: "Precios", href: "#precios" },
];

const renderWithRouter = (props: Partial<{
  isOpen: boolean;
  openModal: () => void;
  onClose: () => void;
}> = {}) => {
  const utils = render(
    <MemoryRouter>
      <NavMobile
        links={links}
        isOpen={props.isOpen ?? true}
        openModal={props.openModal ?? vi.fn()}
        onClose={props.onClose ?? vi.fn()}
      />
      <div data-testid="backdrop" />
    </MemoryRouter>
  );
  return utils;
};

describe("NavMobile", () => {
  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("no muestra el menú cuando isOpen es false", () => {
    renderWithRouter({ isOpen: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("muestra el menú con role dialog y aria-expanded cuando isOpen es true", () => {
    renderWithRouter({ isOpen: true });
    const menu = screen.getByRole("dialog", { name: /menú de navegación/i });
    expect(menu).toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "true");
  });

  it("renderiza los links de navegación", () => {
    renderWithRouter({ isOpen: true });
    expect(screen.getByText("Producto")).toBeInTheDocument();
    expect(screen.getByText("Precios")).toBeInTheDocument();
  });

  it("renderiza los botones de login y demo", () => {
    renderWithRouter({ isOpen: true });
    expect(screen.getByText("Iniciar sesión")).toBeInTheDocument();
    expect(screen.getByText("Solicitar Demo")).toBeInTheDocument();
  });

  it("llama onClose al presionar Escape", () => {
    const onClose = vi.fn();
    renderWithRouter({ isOpen: true, onClose });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("llama onClose al hacer clic fuera del menú", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithRouter({ isOpen: true, onClose });
    await user.click(screen.getByTestId("backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("llama onClose y luego openModal al solicitar demo", async () => {
    const openModal = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithRouter({ isOpen: true, openModal, onClose });
    await user.click(screen.getByText("Solicitar Demo"));
    expect(openModal).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("bloquea el scroll del body cuando está abierto", () => {
    renderWithRouter({ isOpen: true });
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("restablece el scroll del body al desmontar", () => {
    const { unmount } = renderWithRouter({ isOpen: true });
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

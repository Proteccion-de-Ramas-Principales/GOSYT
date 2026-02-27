// src/components/common/Button.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "@/components/common/Button";

describe("Button", () => {
  it("muestra el texto del children", () => {
    render(<Button>Guardar</Button>);
    expect(screen.getByText("Guardar")).toBeInTheDocument();
  });

  it("llama onClick al hacer clic", async () => {
    const handleClick = vi.fn();  // función mock
    render(<Button onClick={handleClick}>Guardar</Button>);
    await userEvent.click(screen.getByText("Guardar"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("no dispara onClick cuando está disabled", async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>Guardar</Button>);
    await userEvent.click(screen.getByText("Guardar"));
    expect(handleClick).not.toHaveBeenCalled();
  });
});

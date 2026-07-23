import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from '../Button';

describe('Button Component', () => {
  
  it('debería renderizar el texto correctamente', () => {
    // Arrange
    render(<Button>Click me</Button>);
    
    // Act & Assert
    const buttonElement = screen.getByText('Click me');
    expect(buttonElement).toBeInTheDocument();
  });

  it('debería responder al evento onClick', () => {
    // Arrange
    const handleClick = vi.fn(); // Usamos vi.fn() de vitest para crear un "espía" (mock)
    render(<Button onClick={handleClick}>Acción</Button>);
    
    // Act
    const buttonElement = screen.getByText('Acción');
    fireEvent.click(buttonElement);
    
    // Assert
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('debería aplicar las clases de la variante "ghost"', () => {
    render(<Button variant="ghost">Ghost Button</Button>);
    const buttonElement = screen.getByText('Ghost Button');
    
    // Verificamos que tenga las clases de Tailwind correspondientes a ghost
    expect(buttonElement.className).toContain('bg-transparent');
    expect(buttonElement.className).toContain('hover:bg-slate-100');
  });

  it('debería estar deshabilitado si se le pasa el prop disabled', () => {
    render(<Button disabled>Disabled</Button>);
    const buttonElement = screen.getByText('Disabled');
    
    expect(buttonElement).toBeDisabled();
    expect(buttonElement.className).toContain('disabled:opacity-50');
  });

});

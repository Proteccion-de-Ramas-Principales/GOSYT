
interface ButtonProps {
    children: React.ReactNode;
    className?: string;
    type?: "button" | "submit" | "reset" | undefined;
    name?: string;
    onClick?: () => void;
    disabled?: boolean;
}

export default function Button(
    { children, 
      className, 
      type, 
      name, 
      onClick,
      disabled,
    }: ButtonProps) {
    return (
        <button
            onClick={onClick}
            className={className}
            type={type}
            name={name}
            disabled={disabled}
        >
            {children}

        </button>
    )
}

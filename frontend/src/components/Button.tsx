











interface ButtonProps {
    children: React.ReactNode;
    name?: string;
    onClick?: () => void;
}

export default function Button({ children, name, onClick }: ButtonProps) {
    return (
        <button
            onClick={onClick}
            className={`${name === "Editar" ? "bg-blue-500 cursor-pointer hover:bg-blue-700 text-white text-[12px] font-bold py-2 px-4 rounded" : "bg-red-500 cursor-pointer hover:bg-red-700 text-[12px] text-white font-bold py-2 px-4 rounded"}`}>
            {children}
        </button>
    )
}

interface ButtonProps{
    children: React.ReactNode;
    name?: string;
}

export default function Button({children, name}: ButtonProps) {
    return (
        <button className={`${name === "Editar" ? "bg-blue-500 cursor-pointer hover:bg-blue-700 text-white text-[12px] font-bold py-2 px-4 rounded" : "bg-red-500 cursor-pointer hover:bg-red-700 text-[12px] text-white font-bold py-2 px-4 rounded" }`}> 
            {children}
        </button>
    )
}

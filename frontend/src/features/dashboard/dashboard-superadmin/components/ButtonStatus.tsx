interface PropsButton {
    text: string;
    color: string;
    onClick: () => void;
}

export default function ButtonStatus({text, color, onClick}:PropsButton) {
    return (
        <button 
            onClick={onClick} 
            className={` ${color} text-white text-sm px-3 py-1.5 rounded-lg hover:bg-brand-light transition-all cursor-pointer`}>
            {text}
        </button>
    )
}

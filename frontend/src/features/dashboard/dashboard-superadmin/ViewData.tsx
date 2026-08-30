

interface PropsViewData {
    number: number;
    text: string;
}

export default function ViewData({number, text}:PropsViewData) {
    return (
        <div className="glass border border-white/50 rounded-2xl shadow-2xl flex flex-col justify-center items-center w-full h-full p-2 ">
            <h2 className=" text-4xl text-accent font-bold ">{number}</h2>
            <p className="text-brand-text font-semibold">{text}</p> 
        </div>
    ) 
}

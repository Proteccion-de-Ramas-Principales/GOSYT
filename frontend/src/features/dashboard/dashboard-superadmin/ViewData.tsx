

interface PropsViewData {
    number: number;
    text: string;
}

export default function ViewData({number, text}:PropsViewData) {
    return (
        <div className="bg-brand-dark flex flex-col justify-center items-center w-full h-full p-2 ">
            <h2 className=" text-4xl text-[#ffff] font-bold ">{number}</h2>
            <p className="text-[#ffff] font-semibold">{text}</p> 
        </div>
    ) 
}

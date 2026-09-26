interface PropsViewData {
    value: number | string;
    label: string;
}

export default function MetricCard({value, label}:PropsViewData) {
    return (
        <div className="glass border border-white/50 rounded-2xl shadow-2xl flex flex-col justify-center items-center w-full h-full p-2 ">
            <h2 className=" text-4xl text-accent font-bold ">{value}</h2>
            <p className="text-brand-text font-semibold">{label}</p> 
        </div>
    ) 
}
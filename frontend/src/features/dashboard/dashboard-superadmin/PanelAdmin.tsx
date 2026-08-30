
import Button from './Button'

const dataDemo = [
    {
        id: 1,
        name: "Empresa Demo",
        email: "[EMAIL_ADDRESS]",
        phone: "123456789",
        status: "pending",
    },
    {
        id: 2,
        name: "Empresa Demo 2",
        email: "[EMAIL_ADDRESS]",
        phone: "123456789",
        status: "approved",
    },
    {
        id: 3,
        name: "Empresa Demo 3",
        email: "[EMAIL_ADDRESS]",
        phone: "123456789",
        status: "denied",
    },
]

export default function PanelAdmin() {
  return (
    <div className='glass border border-white/50 rounded-2xl p-4 shadow-sm'>
        <div className='bg-brand-card font-bold border border-gray-100 shadow-sm p-2 rounded-2xl flex flex-col justify-center items-center  max-w-sm'>
            <div className='flex flex-col justify-center items-center mb-5'>
                <h2 className='text-accent mb-3'>Solicitudes Demo </h2>
                <div className='flex gap-4'>
                    <Button 
                        text='Aprobadas' 
                        color='bg-brand' 
                        onClick={() => {}} 
                    />
                    <Button 
                        text='Pendientes' 
                        color='bg-brand' 
                        onClick={() => {}} 
                    />
                    <Button 
                        text='Rechazadas' 
                        color='bg-brand' 
                        onClick={() => {}} 
                    />
                </div>
            </div>
            <div className='w-full flex flex-col gap-1'>
                {dataDemo.map((data) => (
                    <div 
                        className='bg-brand-card border flex justify-between border-gray-200 w-full h-full py-2 px-4 rounded-2xl shadow-sm hover:shadow-elegant hover:translate-y-0.3 transition-all duration-300'
                        key={data.id}
                    >
                        <p className=''>
                            {data.name}
                        </p>
                        <button 
                            className='rounded-lg bg-brand py-1 px-2 text-white text-xs font-semibold hover:bg-brand-light transition-all duration-300 cursor-pointer'
                        >
                            Ver detalle
                        </button>
                    </div>
                ))}
            </div>
        </div>
    </div>
  )
}

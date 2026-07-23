// components
import Button from '@/components/common/Button'
import ImageWithFallback from '@/components/common/ImageWithFallback'


// Interfaces de los props
interface EmployeeCardProps {
    id: number,
    firstName: string,
    secondName: string | null | undefined,
    firstLastName: string,
    secondLastName: string | null | undefined,
    email: string,
    role: string,
    telefono: string | null | undefined,
    avatar: string | null | undefined,
    isEditing: boolean,
    onEditing: () => void,
    onDelete: () => void,

}

export default function EmployeeCard (
    {
       firstName,
       secondName,
       firstLastName,
       secondLastName,
       email,
       role,
       telefono,
       avatar,
       isEditing,
       onEditing,
       onDelete,
    }: EmployeeCardProps) {

    return (
        <div className="bg-brand-card border border-brand-border w-full flex p-2 rounded-lg">
            <ImageWithFallback
                src={avatar || undefined}
                alt={`${firstName} ${firstLastName}`}
                className="w-[70px] h-[70px] rounded-full mr-2 object-cover"
            />

            <div className="flex  w-full justify-between max-[400px]:flex-col  max-[1159px]:gap-2">
                <div className=" flex flex-col h-full w-full ">
                    <p className="text-[12px]">
                        <span>Nombre:</span> {firstName} {secondName} {firstLastName} {secondLastName}
                    </p>
                    <p className="text-[12px]" >
                        <span>Cargo:</span> {role}
                    </p>
                    <p className="text-[12px]">
                        <span>Email:</span> {email}
                    </p>
                    <p className="text-[12px]">
                        <span>Telefono:</span> {telefono}
                    </p>
                </div>
                <div className="flex justify-center items-center gap-2">
                    <Button
                        name="Editar"
                        onClick={onEditing}
                        className='bg-brand-accent p-2 rounded-lg text-brand-dark font-bold cursor-pointer hover:bg-brand-accent/80 transition-colors'
                    >
                        {isEditing ? "Cancelar" : "Editar"}

                    </Button>
                    <Button
                        name='Eliminar'
                        onClick={onDelete}
                        className='bg-red-500 p-2 rounded-lg text-white font-bold cursor-pointer hover:bg-red-600 transition-colors'
                    >
                        Eliminar

                    </Button>
                </div>
            </div>
        </div>
    )
}

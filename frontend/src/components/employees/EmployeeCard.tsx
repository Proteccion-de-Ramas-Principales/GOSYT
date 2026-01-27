
import Button from '@/components/common/Button'


export default function EmployeeCard({
    id,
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
}: {
    id: string,
    firstName: string,
    secondName: string | null | undefined,
    firstLastName: string,
    secondLastName: string | null | undefined,
    email: string,
    role: string,
    telefono: string | null | undefined,
    avatar: string | null | undefined,
    isEditing: boolean,
    onEditing: (employeeId: string) => void,
    onDelete: (employeeId: string) => void,
}) {





    return (
        <div className="bg-white  w-full flex   p-2 rounded-lg">
            {avatar ? (
                <img
                    src={avatar}
                    alt="nombre empleado"
                    className="w-[70px] h-[70px] rounded-full mr-2"
                />

            ) : (
                <img
                    src="../avatarsinperfil.jpg"
                    alt="nombre empleado"
                    className="w-[70px] h-[70px] rounded-full mr-2"
                />
            )
            }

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
                        onClick={() => onEditing(id)}
                    >
                        {isEditing ? "Cancelar" : "Editar"}
                    </Button>
                    <Button
                        name='Eliminar'
                        onClick={() => onDelete(id)}>Eliminar</Button>
                </div>
            </div>
        </div>
    )
}

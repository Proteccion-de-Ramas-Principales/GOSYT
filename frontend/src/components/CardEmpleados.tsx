
import Button from './Button'

export function CardEmpleados({
    firstName,
    secondName,
    firstLastName,
    secondLastName,
    email,
    role,
    telefono,
    avatar
}: {
    firstName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    email: string,
    role: string,
    telefono: string,
    avatar: string,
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
                    <Button name="Editar" >Editar</Button>
                    <Button>Eliminar</Button>
                </div>
            </div>
        </div>
    )
}

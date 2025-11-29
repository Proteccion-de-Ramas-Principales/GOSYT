
import Button from './Button'

export function CardEmpleados({
    firtsName,
    secondName,
    firstLastName,
    secondLastName,
    email,
    role,
    telefono,
}: {
    firtsName: string,
    secondName: string,
    firstLastName: string,
    secondLastName: string,
    email: string,
    role: string,
    telefono: string,
}) {
    return (
        <div className="bg-white  w-full flex   p-2 rounded-lg">
            <img
                src="../avatarsinperfil.jpg"
                alt="nombre empleado"
                className="w-[70px] "
            />
            <div className="flex  w-full justify-between max-[400px]:flex-col  max-[1159px]:gap-2">
                <div className=" flex flex-col h-full w-full ">
                    <p className="text-[12px]">
                        <span>Nombre:</span> {firtsName} {secondName} {firstLastName} {secondLastName}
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

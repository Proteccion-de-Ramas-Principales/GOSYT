
import Button from './Button'

export function CardEmpleados() {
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
                        <span>Nombre:</span> Dabinson Stiven Felix Alvis
                    </p>
                    <p className="text-[12px]" >
                        <span>Cargo:</span> Tecnico
                    </p>
                    <p className="text-[12px]">
                        <span>Email:</span> StivenFelix12@gmail.com
                    </p>
                    <p className="text-[12px]">
                        <span>Telefono:</span> +57 30012345657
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

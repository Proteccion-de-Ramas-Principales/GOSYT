



import { useAuth } from '../../contexts/AuthContexts'
import { nombreCompleto, apellidoCompleto, telefonoCompleto } from '../../utils/formatters/names';

export default function DetailProfile() {

    const { user } = useAuth();

    return (
        <>
            {/* Card Datos existentes */}
            <div className=" bg-white shadow-lg  flex flex-col gap-1 p-4 rounded-lg max-[640px]:w-auto max-[640px]:p-2 mt-2 lg:w-auto ">
                <div className=" bg-red-400 flex gap-2 p-1 rounded ">
                    <span className=" text-white font-bold">
                        Nombres:
                    </span>
                    <p className="text-gray-100 uppercase">
                        {nombreCompleto(user)}
                    </p>
                </div>
                <div className="bg-red-400 flex gap-2 p-1 rounded">
                    <span className="text-white font-bold">
                        Apellidos:
                    </span>
                    <p className="text-gray-100 uppercase">
                        {apellidoCompleto(user)}
                    </p>
                </div>
                <div className="bg-red-400 flex gap-2 p-1 rounded">
                    <span className="text-white font-bold">Cargo:</span>
                    <p className="text-gray-100 uppercase">
                        {user ? user.role : "No disponible"}
                    </p>
                </div>
                <div className="bg-red-400 flex gap-2 p-1 rounded">
                    <span className="text-white font-bold">Correo electronico:</span>
                    <p className="text-gray-100 uppercase">
                        {user ? user.email : "No disponible"}
                    </p>
                </div>
                <div className="bg-red-400 flex gap-2 p-1 rounded">
                    <span className=" text-white font-bold">
                        Telefono:
                    </span>
                    <p className=" text-gray-100 uppercase">
                        {telefonoCompleto(user)}
                    </p>
                </div>
            </div>
        </>
    )
}

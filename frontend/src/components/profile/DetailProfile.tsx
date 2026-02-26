
import { useAuth } from '../../contexts/AuthContexts'
import { nombreCompleto, apellidoCompleto, telefonoCompleto } from '../../utils/formatters/names';

export default function DetailProfile() {

    const { user } = useAuth();

    return (
        <>
            {/* Card Datos existentes */}
            <div className=" bg-brand-card shadow-lg  flex flex-col gap-1 p-4 rounded-lg max-[640px]:w-auto max-[640px]:p-2 mt-2 lg:w-auto ">
                <div className=" bg-brand-light flex gap-2 p-1 rounded ">
                    <span className=" text-brand-text-muted font-bold">
                        Nombres:
                    </span>
                    <p className="text-brand-text-muted uppercase">
                        {nombreCompleto(user)}
                    </p>
                </div>
                <div className="bg-brand-light flex gap-2 p-1 rounded">
                    <span className="text-brand-text-muted font-bold">
                        Apellidos:
                    </span>
                    <p className="text-brand-text-muted uppercase">
                        {apellidoCompleto(user)}
                    </p>
                </div>
                <div className="bg-brand-light flex gap-2 p-1 rounded">
                    <span className="text-brand-text-muted font-bold">
                        Cargo:
                    </span>
                    <p className="text-brand-text-muted uppercase">
                        {user && user.role === "owner" ? "Administrador" : user?.role}
                    </p>
                </div>
                <div className="bg-brand-light flex gap-2 p-1 rounded">
                    <span className="text-brand-text-muted font-bold">Email:</span>
                    <p className="text-brand-text-muted uppercase">
                        {user ? user.email : "No disponible"}
                    </p>
                </div>
                <div className="bg-brand-light flex gap-2 p-1 rounded">
                    <span className=" text-brand-text-muted font-bold">
                        Telefono:
                    </span>
                    <p className=" text-brand-text-muted uppercase">
                        {telefonoCompleto(user)}
                    </p>
                </div>
            </div>
        </>
    )
}

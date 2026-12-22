
import { useAuth } from "@/contexts/AuthContexts";
import DetailProfile from "@/features/profile/components/DetailProfile";
import { MainForm } from "@/features/profile/components/MainForm";
import ImageWithFallback from "@/components/common/ImageWithFallback";


export default function UpdateData() {
    const { user } = useAuth();

    return (
        <>
            {/* // Avatar carga de imagen y informacion de perfil */}
            <div className="flex items-center mb-8   gap-3 max-[640px]:flex max-[640px]:flex-col max-[640px]:p-4 ">
                <div className="w-1/4">
                    <p className="text-brand-text-muted text-2xl font-bold">
                        Avatar
                    </p>
                </div>
                <div className=" lg:w-2xs max-[640px]:m-auto ">
                    <div className="relative mb-2">
                        <ImageWithFallback
                            src={user?.avatar}
                            alt={user?.firstName}
                            fallbackSrc={'/avatarsinperfil.jpg'}
                            className='w-40 h-40 h6 object-cover rounded-full '
                        />
                    </div>
                    <p className="text-brand-text text-sm">file types: png, jpg, jpeg.</p>
                </div>
                {/* // Card detalles de perfil */}
                <DetailProfile />
            </div>

            <hr className="my-8 border-gray-800/30 " />

            <MainForm
                mode="edit"
                employeeId={user?.id}
                submitLabel="Actualizar Perfil"
            />

            <hr className="my-8 border-gray-800/30 " />
        </>
    );
}

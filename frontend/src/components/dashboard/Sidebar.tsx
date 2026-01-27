
import { Link } from "react-router-dom";
// Icons libreria
import {
    RiCustomerService2Line,
    RiCalendarTodoLine,
    RiLogoutCircleRLine,
    RiAddLargeFill,
    RiHome4Line
} from "react-icons/ri";
//context
import { useAuth } from "../../contexts/AuthContexts";
//hook capitalizing
import { capitalizeFirst as capFirst } from "../../utils/formatters/names";

const SidebarDashboard = () => {
    const { user, logout } = useAuth();

    const handleSubmit = logout;

    return (
        <>
            <div
                className={` bg-gray-700 xl:h-[100vh] overflow-y-scroll fixed  w-[224px] h-full top-0 bg-secondary-100 p-4 flex flex-col justify-between z-50 `}
            >
                <div className=" mt-[100px]">
                    <h1 className="text-center text-2xl font-extrabold text-white mb-10">
                        {user?.company?.name}
                    </h1>
                    <h4 className="text-center text-2xl font-bold text-white mb-10">
                        Dashboard del <span className=" text-2xl  ">{capFirst(user?.role)}</span>
                    </h4>
                    <ul>
                        <li>
                            <Link
                                to="/dashboardemo"
                                className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                            >
                                <RiHome4Line className="text-green-500" /> Inicio
                            </Link>
                        </li>

                        {/** Permisos para ADMINISTRADOR */}
                        {user?.role == "administrador" ?
                            <>
                                <li>
                                    <Link
                                        to="/"
                                        className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                                    >
                                        <RiAddLargeFill className="text-green-500" /> Crear Orden
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/dashboard/created-empleado"
                                        className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                                    >
                                        <RiAddLargeFill className="text-green-500" /> Crear empleado
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/"
                                        className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                                    >
                                        <RiAddLargeFill className="text-green-500" /> Crear Orden
                                    </Link>
                                </li>
                            </>
                            : ""
                        }
                        <li>
                            <Link
                                to="/tickets"
                                className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                            >
                                <RiCustomerService2Line className="text-green-500" /> Soporte
                                técnico
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/"
                                className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-gray-600"
                            >
                                <RiCalendarTodoLine className="text-green-500" /> Calendario
                            </Link>
                        </li>
                    </ul>
                </div>
                <nav>
                    <button
                        onClick={handleSubmit}
                        className="text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors bg-red-500 hover:bg-red-600"
                    >
                        <RiLogoutCircleRLine className="text-primary" /> Cerrar sesión
                    </button>
                </nav>
            </div>
        </>
    );
};

export default SidebarDashboard;


import { Link } from "react-router-dom";
// Icons libreria
import {
    RiBarChart2Line,
    RiCustomerService2Line,
    RiCalendarTodoLine,
    RiLogoutCircleRLine,
    RiAddLargeFill
} from "react-icons/ri";
//context
import { useAuth } from "../contexts/AuthContexts";
//hook capitalizing
import { capFirst } from "../hooks/capitalizing";

const Sidebar = () => {
    const {user} = useAuth();
  
  return (
    <>
        <div
            className={` bg-[#6A89A7] xl:h-[100vh] overflow-y-scroll fixed  xl:w-auto h-full top-0 bg-secondary-100 p-4 flex flex-col justify-between z-50 `}
        >
            <div className=" mt-[100px]">
                <h1 className="text-center text-2xl font-bold text-white mb-10">
                    Dashboard del <span className=" text-2xl  ">{capFirst(user.cargo)}</span>
                </h1>
                <ul>
                    <li>
                        <Link
                            to="/"
                            className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-[#88BDF2]"
                        >
                            <RiAddLargeFill className="text-primary" /> Crear Orden
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/"
                            className="text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-[#88BDF2]"
                        >
                            <RiBarChart2Line className="text-primary" /> Analíticas
                        </Link>
                    </li>

                    <li>
                        <Link
                            to="/tickets"
                            className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-[#88BDF2]"
                        >
                            <RiCustomerService2Line className="text-primary" /> Soporte
                        técnico
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/"
                            className=" text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-[#88BDF2]"
                        >
                            <RiCalendarTodoLine className="text-primary" /> Calendario
                        </Link>
                    </li>
                </ul>
            </div>
            <nav>
                <Link
                    to="/"
                    className="text-white flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors bg-[#88BDF2] hover:bg-blue-400"
                >
                    <RiLogoutCircleRLine className="text-primary" /> Cerrar sesión
                </Link>
            </nav>
        </div>
    </>
);
};

export default Sidebar;

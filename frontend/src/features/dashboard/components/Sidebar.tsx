
import { Link } from "react-router-dom";
// Icons libreria
import {
    RiCustomerService2Line,
    RiCalendarTodoLine,
    RiLogoutCircleRLine,
} from "react-icons/ri";
import { TbHeartRateMonitor } from "react-icons/tb";
import { 
    AiOutlineTool,
    AiOutlineUsergroupAdd,
    AiOutlineCreditCard,
    AiOutlineThunderbolt
 } from "react-icons/ai";
//context
import { useAuth } from "@/contexts/AuthContexts";
//hook capitalizing
import { capitalizeFirst as capFirst } from "@/utils/formatters/names";
import SubscriptionStatus from "./SubscriptionStatus";

const SidebarDashboard = () => {
    const { user, company, subscription, logout } = useAuth();

    const getPlanName = (planId: number | any) => {
        if (planId === 1) return "Demo"
        if(planId === 2 ) return "Basic"
        if(planId === 3 ) return "Pro"
        if(planId === 4 ) return "Enterprise"
        return "Sin plan"
    };

    const handleSubmit = logout;

    return (
        <>
            <div
                className={` bg-brand xl:h-[100vh] overflow-y-scroll fixed  w-[225px] h-full top-0 bg-secondary-100 p-4 flex flex-col justify-between z-50 `}
            >
                <h1 className="text-center text-2xl font-extrabold text-white mt-10">
                    GOSYT
                </h1> 
                <hr className="my-5 border-brand-accent"/>

                <div className="flex flex-col items-center">
                    <img src="https://i.pinimg.com/474x/1d/b6/a5/1db6a53d0dd5bb09efcade27ba019d2d.jpg" className="w-28 rounded-full border-2 border-white" />
                    <h2 className="text-center text-2xl font-extrabold text-white mb-5">
                        {capFirst(company?.companyName || undefined)}
                    </h2>
                </div>

                 <hr className="my-5 border-brand-accent"/>

                <div className="flex flex-col items-center">  
                    <ul>
                        <li>
                            <Link
                                to="/dashboard/work-orders"
                                className=" text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-brand-light transition-colors"
                            >
                                <TbHeartRateMonitor className="text-brand-card w-6 h-6" /> Dashboard
                            </Link>
                        </li>

                        {/** Permisos para ADMINISTRADOR */}
                        {user?.role == "owner" ?
                            <>
                                <li>
                                    <Link
                                        to="/dashboard/created-work-order"
                                        className=" text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg transition-colors hover:bg-brand-light"
                                    >
                                        <AiOutlineTool className="text-brand-card w-6 h-6" /> Ordenes 
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/dashboard/created-empleado"
                                        className=" text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg transition-colors hover:bg-brand-light"
                                    >
                                        <AiOutlineUsergroupAdd className="text-brand-card w-8 h-6" /> Cargar personal
                                    </Link>
                                </li> 
                                <li>
                                    <Link 
                                        to="/dashboard/view-employees"
                                        className="text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg  transition-colors hover:bg-brand-light"
                                    >
                                        <AiOutlineUsergroupAdd className="text-brand-card w-6 h-6"/>
                                        Ver personal
                                    </Link>
                                </li>
                                <li>
                                    <Link 
                                        to="/dashboard/billing"
                                        className="text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg  transition-colors hover:bg-brand-light"
                                    >
                                        <AiOutlineCreditCard className="text-brand-card w-6 h-6"/>
                                        Facturación
                                    </Link>
                                </li>
                                <li>
                                    <Link 
                                        to="/dashboard/upgrade"
                                        className="text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg  transition-colors hover:bg-brand-light"
                                    >
                                        <AiOutlineThunderbolt className="text-brand-card w-6 h-6"/>
                                        Mejorar Plan
                                    </Link>
                                </li>
                            </>
                            : ""
                        }
                        <li>
                            <Link
                                to="/tickets"
                                className=" text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-brand-light"
                            >
                                <RiCustomerService2Line className="text-brand-card w-6 h-6" /> Soporte
                                técnico
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/"
                                className=" text-brand-card flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors hover:bg-brand-light"
                            >
                                <RiCalendarTodoLine className="text-brand-card w-6 h-6" /> Calendario
                            </Link>
                        </li>
                    </ul>
                </div>

                {subscription ? (
                    <div className="mt-auto mb-4">
                        <SubscriptionStatus 
                            status={subscription.status || "expired"} 
                            expiresAt={subscription.expiresAt || ""} 
                            planName={getPlanName(subscription.planId || 0)} // Simplificado para este MVP
                        />
                    </div>
                ) : (
                    <div className="mt-auto mb-4">
                        <SubscriptionStatus 
                            status={ "expired"} 
                            expiresAt={""} 
                            planName={getPlanName(0)} // Simplificado para este MVP
                        />
                    </div>
                )}

                <nav>
                    <button
                        onClick={handleSubmit}
                        className="text-brand-card font-bold flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-secondary-900 transition-colors bg-accent cursor-pointer hover:bg-accent-content"
                    >
                        <RiLogoutCircleRLine className="text-primary" /> Cerrar sesión
                    </button> 
                </nav>
            </div>
        </>
    );
};

export default SidebarDashboard;

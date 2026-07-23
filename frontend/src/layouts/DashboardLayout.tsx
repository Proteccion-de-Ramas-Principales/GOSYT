import { useState } from "react";
import { BsChevronDoubleRight, BsChevronDoubleLeft } from "react-icons/bs";
import Sidebar from "@/features/dashboard/components/Sidebar";
import HeaderDashboard from "@/features/dashboard/components/Header";
import { Outlet } from "react-router-dom";
import { useGlobalSocketListeners } from "@/hooks/useGlobalSocketListeners";


export default function DashboardLayout() {
  // Activar los listeners globales de WebSocket para notificaciones
  useGlobalSocketListeners();

  // estado para abrir/cerrar el sidebar en móviles
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // helpers para abrir/cerrar
  const openSidebar = () => setSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar: visible en pantallas grandes, en móviles con botón para abrir */}
      <aside
        className={` shadow-md
                      min-w-[225px] h-full hidden lg:block
                    ${isSidebarOpen ? "block" : "hidden"}`
        }
      >
        <Sidebar />
      </aside>

      {/* Drawer móvil: panel sidebar que aparecera desde la izquierda en móviles */}
      <div
        className={`fixed inset-y-0  z-50 w-55 max-w-full transform ${isSidebarOpen ? "translate-x-1 " : "-translate-x-full"
          } transition-transform duration-500 ease-in-out  lg:hidden`}
      >
        <Sidebar />
      </div>

      {/* Overlay cuando está abierto en móvil */}
      {isSidebarOpen && (
        <button
          className="fixed inset-0 bg-black opacity-50 z-5 lg:hidden"
          onClick={closeSidebar}
          aria-label="Cerrar menú de navegación"
          title="Cerrar menú"
        />
      )}

      {/* Botón flotante para abrir el Sidebar en móvil */}
      {/* Botón flotante manejo de cambio del boton */}
      {
        isSidebarOpen ? 
        <button
          className="fixed z-50 w-[30px] font-extrabold top-1 left-2 lg:hidden p-2 rounded-full bg-brand-dark text-white shadow-lg cursor-pointer"
          onClick={openSidebar}
          aria-label="Abrir menú de navegación"
          title="Abrir menú"
        >
          <BsChevronDoubleLeft className="text-1xl font-extrabold " />
        </button>
          : <button
            className="fixed z-50 w-[30px] font-extrabold top-1 left-2 lg:hidden p-2 rounded-full bg-brand-dark text-white shadow-lg cursor-pointer"
            onClick={openSidebar}
            aria-label="Abrir menú de navegación"
            title="Abrir menú"
          >
            <BsChevronDoubleRight className="text-1xl " />
          </button>
      }


      {/* Área principal: header + contenido outlet */}
      <main className="flex-1">
        <HeaderDashboard />
        <section className="bg-brand-bg h-[90vh] overflow-y-scroll">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

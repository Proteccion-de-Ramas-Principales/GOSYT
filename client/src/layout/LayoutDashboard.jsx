import { useState } from "react";
import { BsChevronDoubleRight, BsChevronDoubleLeft } from "react-icons/bs";
import Sidebar from "../components/Sidebar";
import HeaderDashboard from "../components/HeaderDashboard";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  // estado para abrir/cerrar el sidebar en móviles
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // helpers para abrir/cerrar
  const openSidebar = () => setSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row-reverse">
      {/* Sidebar: visible en pantallas grandes, oculto en móviles con botón para abrir */}
      <aside
        className={` shadow-md
                      min-w-[240px] h-full hidden lg:block
                    ${isSidebarOpen ? "block" : "hidden"}`
                  }
      >
        <Sidebar />
      </aside>

      {/* Drawer móvil: panel sidebar que aparecera desde la izquierda en móviles */}
      <div
        className={`fixed inset-y-0  z-50 w-50 max-w-full transform ${
          isSidebarOpen ? "translate-x-1 " : "-translate-x-full"
        } transition-transform duration-500 ease-in-out border-r border-blue-400 lg:hidden`}
      >
        <Sidebar />
      </div>

      {/* Overlay cuando está abierto en móvil */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Botón flotante para abrir el Sidebar en móvil */}
      {/* Botón flotante manejo de cambio del boton */}
      {
        isSidebarOpen ? <button
                          className="fixed z-50 w-[60px] font-extrabold top-3 left-4 lg:hidden p-3 rounded-full bg-[#88BDF2] text-white shadow-lg cursor-pointer"
                          onClick={openSidebar}
                          aria-label="Abrir menú de navegación"
                          title="Abrir menú"
                        > 
                          <BsChevronDoubleLeft className="text-2xl font-extrabold ml-[6px]"/>
                        </button>
                      :  <button
                          className="fixed z-50 w-[60px] top-3 left-4 lg:hidden p-3 rounded-full bg-[#88BDF2] text-white shadow-lg cursor-pointer"
                          onClick={openSidebar}
                          aria-label="Abrir menú de navegación"
                          title="Abrir menú"
                        > 
                          <BsChevronDoubleRight className="text-2xl ml-[6px]"/>
                        </button> 
      }
      

      {/* Área principal: header + contenido outlet */}
      <main className="flex-1">
        <HeaderDashboard />
        <section className="bg-[#E0E0E0] h-[90vh] overflow-y-scroll">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

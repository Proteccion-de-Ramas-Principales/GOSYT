import "./NavBar.css";
import {Dialog, DialogPanel, } from '@headlessui/react';
import { Bars3Icon, XMarkIcon} from '@heroicons/react/24/outline'
import { useState } from 'react';
  

const navigations = [
    { name: "Home", href: "#" },
    { name: "About", href: "#" },
    { name: "Services", href: "#" },
    { name: "Contact", href: "#" },
];

export const NavBar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
      <> 
        {/** Menú de navegación */}
        <nav aria-label="Global" className="bg-white/20 backdrop-blur shadow transition-all duration-500 ease-in-out w-full   ">
          {/** Contenedor principal del menú */}
          <div className='  flex justify-center items-center  lg:gap-40 p-8  md:gap-120  sm:gap-100 max-[439px]:gap-42 min-[439px]:gap-50'>
            {/** Logo */}
            <div className="flex mr-2.5 ">
              <a href="#" className="flex items-center gap-2 group" aria-label='Ir a la pagina principal de GOSYT'>

                <img
                  alt="Logo oficial de GOSYT"
                  src='gosyt.png'
                  decoding='async'
                  className='w-6  h-auto sm:w-8 lg:w-[42px] transition-transform duration-300 group-hover:scale-105'
                  style={{ width: '120px', color:'transparent' }}
                />
              </a>
            </div>
            {/** Botón de menú móvil */}
            <div className="flex lg:hidden bg-white ">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="-m-2.5 w-12 h-12 inline-flex items-center justify-center rounded-md p-2.5"
              >
                <span className="sr-only">Open main menu</span>
                <Bars3Icon aria-hidden="true" className="size-20 text-[#01C3C3] font-bold" />
              </button>
            </div>
            {/** Menú de navegación en dispositivos móviles */}
            <div className="hidden  lg:flex  lg:gap-x-10">
              {navigations.map((item) => (
                <div key={item.name} className='boxnav'>
                  <a key={item.name} href={item.href} className="listnav">
                    {item.name}
                  </a>
                </div>
              ))}
            </div>
          </div>  
        </nav>
        {/** Menú de navegación en dispositivos móviles */}
        <Dialog open={mobileMenuOpen} onClose={setMobileMenuOpen} className='transition-all duration-500 ease-in-out'>
          {/** Fondo del menú */}
          <div className="fixed inset-0 z-50 bg-black/30" />
          {/** Panel del menú */}
          <DialogPanel className="fixed inset-y-0 right-0 z-50 w-[300px] overflow-y-auto bg-[#01C3C3] p-6  ">
            {/** Logo y botón de cierre movil */}
            <div className="flex items-center justify-between mt-2">
              <a href="#" className="-m-1.5 p-1.5">
                <span className="sr-only">Your Company</span>
                <img
                  alt=""
                  src="/gosyt.png"
                  className="h-20 rounded-3xl w-auto"
                />
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="-m-2.5 rounded-md p-2.5 cursor-pointer"
              >
                <XMarkIcon aria-hidden="true" className="size-6 h-10 w-20  text-white" />
              </button>
            </div>
            {/** Contenido del menú */}
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
              {/** Elementos del menú */}
                <div className="space-y-2 py-6 mt-5">
                  {navigations.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="-mx-3 block rounded-lg px-3 py-2 text-[18px] text-decoration-none font-semibold text-white hover:bg-blue-300"
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
                <div className="py-6">
                  <a
                    href="#"
                    className="-mx-3 block rounded-lg px-3 py-2.5 text-[25px] font-semibold text-white text-decoration-none hover:bg-blue-300"
                  >
                    Inisio Sesion
                  </a>
                </div>
              </div>
            </div>
          </DialogPanel>
        </Dialog>   
      </>
    )
}


// import "./NavBar.css";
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
         <nav aria-label="Global" className="bg-white/20 backdrop-blur shadow transition-all duration-500 ease-in-out w-full fixed top-10 ">
          <div className='  flex justify-center items-center  gap-12 p-8'>
            <div className="flex mr-2.5 ">
              <a href="#" className="flex items-center gap-2 group" aria-label='Ir a la pagina principal de GOSYT'>
               
                <img
                  alt="Logo oficial de GOSYT"
                  src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                  decoding='async'
                  className='w-6  h-auto sm:w-8 lg:w-[42px] transition-transform duration-300 group-hover:scale-105'
                  style={{ width: '50px', height: '500px', color:'transparent' }}
                />
                <hr className='w-[0.5rem] sm:w-[0.08rem] lg:w-[0.1rem] h-6 sm:h-8 lg:h-[2.65rem] bg-gray-300 border-none' aria-hidden="true" />
                <h1>
                  GOSYT
                </h1>
                 <span className="sr-only">Your Company</span>
              </a>
            </div>
            <div className="flex lg:hidden bg-white ">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="-m-2.5 w-12 h-12 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
              >
                <span className="sr-only">Open main menu</span>
                <Bars3Icon aria-hidden="true" className="size-10" />
              </button>
            </div>
            <div className="hidden  lg:flex  lg:gap-x-10">
              {navigations.map((item) => (
                <div key={item.name} className='p-2 rounded-lg lg:hover:bg-gray-700 transition-colors duration-300 lg:hover:text-blue-500'>
                  <a key={item.name} href={item.href} className=" text-2xl  font-bold text-white">
                    {item.name}
                  </a>
                </div>
              ))}
            </div>
            <div className="hidden ml-3.5 lg:flex  gap-4 lg:justify-center lg:gap-x-5">
               <a href="#" className="text-2xl  text-white font-semibold">
                Sign Up <span aria-hidden="true">&rarr;</span>
              </a>
              <a href="#" className="text-2xl text-white font-semibold">
                Login <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>  
        </nav>
        <Dialog open={mobileMenuOpen} onClose={setMobileMenuOpen} className='w-full'>
          <div className="fixed inset-0 z-50" />
          <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white p-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
            <div className="flex items-center justify-between">
              <a href="#" className="-m-1.5 p-1.5">
                <span className="sr-only">Your Company</span>
                <img
                  alt=""
                  src="https://tailwindcss.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                  className="h-8 w-auto"
                />
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="-m-2.5 rounded-md p-2.5 text-gray-700 cursor-pointer"
              >
                <span className="sr-only">Close menu</span>
                <XMarkIcon aria-hidden="true" className="size-6" />
              </button>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10">
                <div className="space-y-2 py-6">
                  {navigations.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
                <div className="py-6">
                  <a
                    href="#"
                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                  >
                    Log in
                  </a>
                </div>
              </div>
            </div>
          </DialogPanel>
        </Dialog>   
        
        </>
    )
}


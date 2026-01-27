import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Bars3Icon, BellIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'



const navigation = [
  { name: 'Precios', href: '#', current: false },
  { name: 'Contactar', href: '#', current: false },

]


function classNames(...classes: any) {
  return classes.filter(Boolean).join(' ')
}

export default function Example() {
  return (
    <>
      {/*
        This example requires updating your template:

        ```
        <html class="h-full bg-gray-100">
        <body class="h-full">
        ```
      */}
      <div className="min-h-full px-2">
        <Disclosure as="nav" className="bg-white h-[140px]">
          <div className=" mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className=" flex h-auto  items-center  justify-between">
              <div className=" flex items-center w-auto mt-3">
                <div className="shrink-0 ">
                  <img
                    alt="GOSYT"
                    src="./gosyt.png"
                    className="size-30"
                  />
                </div>
                <div className="hidden md:block justify-center w-lg">
                  <div className="   flex items-baseline space-x-6 justify-center">
                    {navigation.map((item) => (
                      <a
                        key={item.name}
                        href={item.href}
                        aria-current={item.current ? 'page' : undefined}
                        className={classNames(
                          item.current ? 'bg-gray-900 text-white' : 'text-gray-400 hover:bg-gray-100',
                          'rounded-md px-3 py-2 text-xl font-medium',
                        )}
                      >
                        {item.name}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <div className=" w-96 flex gap-8 justify-center max-md:hidden">
                    <Link 
                      to="/login"
                      className=" text-gray-400 font-bold  hover:bg-gray-100 rounded-md px-3 py-2 text-xl ">
                      Iniciar Sesion
                    </Link> 
                    <Link  
                      to="/demo"
                      className="bg-blue-400   text-white font-bold text-center p-2 hover:bg-blue-700 rounded-md px-3 py-2 ">
                      Pruebalo gratis
                    </Link>
                    
              </div>
              <div className="-mr-2 flex md:hidden  w-20 h-10 rounded-lg items-center justify-center">
                {/* Mobile menu button */}
                <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-blue-400 hover:text-white focus:outline-2 focus:outline-offset-2 focus:outline-indigo-500">
                  <span className="absolute -inset-0.5" />
                  <span className="sr-only">Open main menu</span>
                  <Bars3Icon aria-hidden="true" className="block size-10 group-data-open:hidden" />
                  <XMarkIcon aria-hidden="true" className="hidden size-6 group-data-open:block" />
                </DisclosureButton>
              </div>
            </div>
          </div>

           {/* Panel móvil como Sidebar desde la derecha (drawer) */}
                  <DisclosurePanel className="md:hidden">
                    {/* Overlay opcional */}
                    <div className="fixed inset-0 bg-black opacity-40" aria-hidden="true" />
                    {/* Sidebar real */}
                    <div className="fixed top-0 right-0 h-full w-80 bg-blue-500 shadow-xl z-50 transform transition-transform duration-300 
                                    translate-x-0">
                      {/* Botón de cerrar dentro del panel (arriba derecha) */}
                      <div className="flex justify-end p-3">
                        <DisclosureButton className="p-2 rounded-md border-2  text-white hover:bg-blue-600 cursor-pointer ">
                          <XMarkIcon className="h-10 w-10 shadow-2xl" />
                        </DisclosureButton>
                      </div>
          
                      {/* Contenido del sidebar */}
                      <nav className="px-4 py-2 space-y-2">
                        {navigation.map((item) => (
                          <a
                            key={item.name}
                            href={item.href}
                            className="block px-3 py-2 rounded-md text-white hover:bg-blue-600"
                          >
                            {item.name}
                          </a>
                        ))}
                        {/* Puedes añadir más contenido aquí: logo, formulario, etc. */}
                      </nav>
          
                      <div className="absolute p-4 text-sm text-white/90 flex flex-col gap-2">
                          <Link 
                            to="/login"
                            className=" text-gray-400 font-bold  hover:bg-gray-100 rounded-md px-3 py-2 text-xl ">
                            Iniciar Sesion
                          </Link> 
                          <Link  
                            to="/demo"
                            className="bg-blue-400   text-white font-bold text-center p-2 hover:bg-blue-700 rounded-md px-3 py-2 ">
                            Pruebalo gratis
                          </Link>
                      </div>
                    </div>
                  </DisclosurePanel>
        </Disclosure> 
         <div className='bg-gray-400 w-full h-0.5'/>
      </div>
     
    </>
  )
}



import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'



const navigation = [
  { name: 'Precios', href: '#', current: false },
  { name: 'Contactar', href: '#', current: false },

]



export default function Example() {

  return (
    <>
      <div>
        <Disclosure as="nav" className="bg-white border-b border-brand-border h-24 flex items-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center shrink-0">
                <Link to="/">
                  <img
                    alt="GOSYT"
                    src="./logoGosyt.png"
                    className="h-16 w-auto"
                  />
                </Link>
                
                {/* Desktop Menu - Optional as per image but kept minimal */}
                <div className="hidden lg:ml-10 lg:flex lg:space-x-8">
                  {navigation.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="text-brand-text hover:text-brand px-3 py-2 text-lg font-bold transition-colors"
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
              </div>

              {/* Botón Iniciar Sesión - Derecha Desktop */}
              <div className="hidden md:flex items-center">
                <Link 
                  to="/login"
                  className="border-2 border-brand text-brand font-bold px-6 py-2 rounded-xl text-lg hover:bg-brand hover:text-white transition-all">
                  Iniciar sesión
                </Link> 
              </div>

              {/* Mobile menu button */}
              <div className="flex md:hidden">
                <DisclosureButton className="inline-flex items-center justify-center p-2 rounded-md text-brand hover:text-brand-light hover:bg-brand-bg focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand cursor-pointer transition-colors">
                  <span className="sr-only">Open main menu</span>
                  <Bars3Icon aria-hidden="true" className="block size-8 group-data-open:hidden" />
                  <XMarkIcon aria-hidden="true" className="hidden size-8 group-data-open:block" />
                </DisclosureButton>
              </div>
            </div>
          </div>

          {/* Panel móvil */}
          <DisclosurePanel className="md:hidden fixed inset-0 z-50 bg-white">
            <div className="p-4 flex flex-col items-center justify-center h-full gap-8">
              <DisclosureButton className="absolute top-6 right-6 p-2 text-brand">
                <XMarkIcon className="h-10 w-10 font-bold" />
              </DisclosureButton>
              
              <div className="flex flex-col items-center gap-6">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="text-brand-text text-3xl font-extrabold hover:text-brand"
                  >
                    {item.name}
                  </a>
                ))}
                <Link 
                  to="/login"
                  className="mt-4 border-2 border-brand text-brand font-bold px-10 py-3 rounded-xl text-2xl hover:bg-brand hover:text-white transition-all">
                  Iniciar sesión
                </Link>
                <Link  
                  to="/demo"
                  className="bg-brand text-white font-bold px-10 py-3 rounded-xl text-2xl shadow-lg">
                  Pruébalo gratis
                </Link>
              </div>
            </div>
          </DisclosurePanel>
        </Disclosure> 
      </div>

     
    </>
  )
}



import './Footer.css'

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
      <footer className="bg-white text-gray-700">
      {/* Contenedor principal con padding responsive */}
      <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Columna 1: Empresa y contacto */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-block h-15 w-8  rounded-full" aria-label="Logo" >
                <img src="/gosyt.png" alt="Logo de GOSYT" className="h-15 w-8 object-cover rounded-full" />
              </span>
              <span className="text-xl  text-[#01C3C3] font-semibold tracking-wide">GOSYT</span>
            </div>
            <p className="text-sm text-gray-600">
              Calle Falsa 123, Ciudad, País
            </p>
            <p className="text-sm text-gray-600">
              Tel: +34 123 456 789 • correo@example.com
            </p>
            <p className="text-sm text-gray-600">
              Horario: lun-vie 9:00–18:00
            </p>
          </div>

          {/* Columna 2: Enlaces útiles */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[#01C3C3]">Enlaces útiles</h4>
            <ul className="text-sm space-y-2 ">
              <li><a href="#" className="footerenlace ">Inicio</a></li>
              <li><a href="#" className="footerenlace ">Acerca de</a></li>
              <li><a href="#" className="footerenlace ">Servicios</a></li>
              <li><a href="#" className="footerenlace ">Soporte / Ayuda</a></li>
              <li><a href="#" className="footerenlace ">Política de privacidad</a></li>
              <li><a href="#" className="footerenlace ">Términos y condiciones</a></li>
            </ul>
          </div>

          {/* Columna 3: Enlaces de la plataforma y estado */}
          <div className="space-y-2">
            <div className="mt-2">
              <span className="inline-flex items-center px-2 py-1 rounded bg-green-100 text-green-700 text-xs">
                Estado: Operando
              </span>
              <span className="ml-3 text-xs text-gray-500">Versión: v1.3.4</span>
            </div>
          </div>
        </div>

        <hr className="my-6 border-gray-200" />

        {/* Pie inferior con derechos y cookies */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span>© {currentYear} GOSYT. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-3">
             <span aria-hidden="true">•</span>
            <a href="#" className="terminos hover:underline">Política de Privacidad</a>
            <span aria-hidden="true">•</span>
            <a href="#" className="terminos hover:underline">Términos y Condiciones</a>
            <span aria-hidden="true">•</span>
            <button className="text-teal-600 hover:text-teal-700 focus:outline-none" aria-label="Abrir cookies">
              Configurar cookies
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
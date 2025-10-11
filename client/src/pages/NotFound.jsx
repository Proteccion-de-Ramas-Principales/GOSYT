import React from "react";
import { motion } from "framer-motion";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex h-screen items-center justify-center bg-blue-500 px-6">
      <div className="grid md:grid-cols-2 items-center bg-white rounded-2xl shadow-xl overflow-hidden max-w-5xl w-full">
        
        {/* Texto lado izquierdo */}
        <div className="p-10">
          <h1 className="text-6xl font-bold text-gray-900">404</h1>
          <h2 className="mt-4 text-2xl font-semibold text-gray-800">
            La página que buscaba no existe.
          </h2>
          <p className="mt-2 text-gray-600">
            Es posible que haya escrito mal la dirección o que la página se haya movido.
          </p>
          <div className="mt-6">
            <button
              onClick={() => (window.location.href = "/")}
              className="flex items-center px-5 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium shadow-md transition"
            >
              <Home className="mr-2 h-5 w-5" /> Ir a la página de inicio
            </button>
          </div>
        </div>
        

        {/* Ilustración lado derecho */}
        <div className="bg-blue-500 flex items-center justify-center p-8 relative">
          {/* Número 404 con animación */}
          <motion.h1
            className="absolute text-white text-[10rem] font-extrabold opacity-20"
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
          >
            404
          </motion.h1>

          {/* Icono central con animación */}
          <motion.div
            className="bg-white p-6 rounded-full shadow-lg z-10"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-20 w-20 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </motion.div>

          {/* Conos animados */}
          <motion.div
            className="absolute bottom-6 left-12"
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <span className="block w-10 h-10 bg-orange-400 border-4 border-white rounded-t-md"></span>
            <span className="block w-10 h-3 bg-gray-900 rounded-b-md"></span>
          </motion.div>

          <motion.div
            className="absolute bottom-6 right-12"
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2, delay: 1 }}
          >
            <span className="block w-10 h-10 bg-orange-400 border-4 border-white rounded-t-md"></span>
            <span className="block w-10 h-3 bg-gray-900 rounded-b-md"></span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

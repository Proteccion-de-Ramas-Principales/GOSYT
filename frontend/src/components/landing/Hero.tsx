import React  from "react";
import { Link } from "react-router-dom";


interface children {
  children: React.ReactNode;
  bgClass: string | string[];
}

const Higlight: React.FC<children> = ({ children , bgClass = "" })  => (
  <span
    className={`font-semibold ${bgClass} rounded-md px-2`}
    style={{
      display: "inline-block",
      backgroundColor: "rgba(255, 229, 100, 0.5)",
    }}
  >
    {children}
  </span>
);
export default function Hero() {
  return (
      <>
      
        <section className="py-12 px-5  overflow-hidden relative lg:flex ">
            <div className="max-w-5xl  mx-auto px-6 text-center md:text-left max-[480px]:w-full">
                {/* Título principal */}
                <div className=" w-auto">
                    <h1 className="text-3xl  sm:text-5xl sm:text-blue-500 font-extrabold tracking-tight mb-6 leading-tight ">
                      Gestiona tus proyectos desde
                      {/*Subrayado de "un solo software" color naranja */}
                      <Higlight bgClass={"bg-red-500"}>{""}un solo software</Higlight>
                    </h1>
                </div>

                {/* Subtítulo con énfasis de color azul en "¡Sencillo, eficiente y a buen precio!" */}
                <p className="text-2xl md:text-2xl font-semibold text-gray-700 mb-8">
                    ¡<span>Sencillo</span>, eficiente y a buen precio!
                </p>
                {/* Botón con estilo */}
                <div className=" flex flex-col sm:flex-row gap-4 justify-center sm-justify-start items-center mb-8">
                    <button className="px-6 py-3 rounded-md bg-blue-500 text-white text-xl font-semibold shadow hover:bg-blue-600 transition cursor-pointer">
                        <Link to="demo">Comienza tu prueba gratis</Link>
                    </button>
                    <button className="px-6 py-3 rounded-md bg-gray-400/50 text-gray-800 text-xl font-semibold hover:bg-gray-300 transition cursor-pointer">
                    Contacta a un consultor
                    </button>
                </div>

                {/* Nota manuscrita (opcional) */}
                <div className="mt-6 text-right md:text-left text-sm text-gray-500 relative">
                    <span className="inline-block bg-white px-2">
                        US$ 9.25 al mes (mas IVA)
                    </span>
                    <span className="block mt-1">Por todas las funciones</span>
                </div>

                {/* Decoración: curva suave inferior (opcional) */}

                </div>
                {/**Imagen principal Hero */}
                <div className=" items-center justify-center  md:flex md:mt-5 rounded-lg  bg-white-/50  ">
                  <img
                    src="https://img.freepik.com/foto-gratis/celebracion-dia-trabajo-retrato-trabajador-trabajo_23-2151755714.jpg?semt=ais_hybrid&w=740&q=80"
                    alt="imagen aleatoria"
                    className="max-w-s rounded-lg  mx-auto md:mx-0"
                  />
                </div> 
        </section>
      </>  
  );    
}   

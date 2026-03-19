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
      
        <section className="py-20 px-5 overflow-hidden relative flex flex-col-reverse lg:flex-row items-center justify-center max-w-7xl mx-auto gap-12">
            {/* Imagen principal Hero - A la izquierda en desktop */}
            <div className="flex items-center justify-center w-full lg:w-1/2">
                <img
                  src="./logoGosyt.png"
                  alt="logo gosyt"
                  className="w-full max-w-md lg:max-w-xl drop-shadow-xl"
                />
            </div> 

            {/* Contenido de texto - A la derecha en desktop */}
            <div className="flex flex-col items-center lg:items-start w-full lg:w-1/2 text-center lg:text-left"> 
                <div className="max-w-xl">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-text tracking-tight mb-4 leading-tight">
                      Gestiona tus Ordenes desde un solo {<Higlight bgClass={"bg-red-500"}>{""} Software</Higlight>}
                    </h1>
                    
                    <p className="text-xl md:text-2xl font-medium text-brand mb-10">
                        ¡Sencillo, simple y a buen precio!
                    </p>

                    {/* Botones */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center mb-10 w-full">
                        <button className="w-full sm:w-auto px-10 py-3 rounded-lg bg-brand text-white text-lg font-bold hover:bg-brand-light transition-all cursor-pointer">
                            <Link to="demo">Registrarse</Link>
                        </button>
                        <button className="w-full sm:w-auto px-8 py-3 rounded-lg border border-brand text-brand text-lg font-bold hover:bg-brand/5 transition-all cursor-pointer bg-white">
                            Comienza la prueba gratis
                        </button>
                    </div>

                    {/* Nota de precio */}
                    <div className="text-sm text-brand-text-muted/70 font-medium">
                        Desde USD $25 al mes (más IVA), por todas las funciones
                    </div>
                </div>
            </div>
        </section>
      </>  
  );    
}   

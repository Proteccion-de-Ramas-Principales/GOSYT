
import './Home.css'
import Button from './Button';



function Home() {
    return (
        <>
            <div className="max-w-full mt-4 mx-auto  md:flex md:flex-col md:justify-center items-center rounded-lg shadow-lg lg:flex-row lg:gap-20 mb-4">
                {/** Contenedor de texto */}
                <div className=" mt-4 text-center lg:text-left px-6 lg:px-0">
                    <h1 className="font text-4xl md:text-6xl lg:text-8xl text-[#01C3C3]">
                    Trabaja mas inteligente con GOSYT</h1>
                    <p className="text-white">Tu plataforma de servicios digitales <span className="font-bold">Gestion de Ordenes Solicitudes y trabajos</span>.</p>
                    {/** Contenedor de botones */}
                     <div className='lg:flex lg:gap-4 lg:justify-center mt-4 md:flex md:gap-8 md:justify-center max-[767px]:flex max-[767px]:flex-col max-[767px]:items-center max-[767px]:gap-4'>
                        <Button>Inicio Sesion</Button> 
                        <Button>Contactanos</Button>
                        </div>
                    </div>    
                    {/** Contenedor de imagen */}
                <div className="mt-4 ">
                    <img src="https://img.freepik.com/vector-premium/concepto-reunion-negocios_115560-158.jpg" alt="Características de GOSYT" className="mt-4 mb-4  " />
                </div>
            </div>
        </>
       
       
    );
}

export default Home;
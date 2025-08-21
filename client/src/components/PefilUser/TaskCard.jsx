import propTypes from 'prop-types';
import ButtonEstado from './ButtonEstado';

export default function TaskCard({orden}) {
    // const childrenButton = {
    //     pendiente:'pendiente',
    //     enProceso:'en proceso',
    //     completado:'completado',
    // };

        
  return (
    <>
        {/* <div className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow duration-300  w-100%">
           
            <div>
                    {
                        orden.image ? <img src={`${orden.image.secure_url}`} alt="imagen de la tarea" className="w-12 h-12"/> : <img src='avatar.png' alt='Perfil por defecto' />
                    }
            </div>
            <div className=' flex flex-col '>
                <p className='text-[11px] '>
                   Numero de orden: <span className='font-bold text[15px]'>{orden.numeroOrden}</span>  
                </p>
                <p className='text-[11px] '>
                    fecha de creacion: <span className='font-bold text[15px]'>{orden.fechaCreacion}</span>
                </p>
                <p className='text-[11px] '>
                    Jefe inmediato: <span className='font-bold text[15px]'>{orden.remitente}</span>
                </p>
            </div>
            <div className='w-full bg-amber-200'>
                <h7 className='w-full text-base font-bold'>{orden.description}</h7>
            </div>
            <div className='flex  flex-col justify-between items-center'>
                <div>Prioridad: <span>{orden.prioridad}</span></div>
                <div>Estado: 
                    <ButtonEstado>{childrenButton.pendiente}</ButtonEstado>
                    <ButtonEstado>{childrenButton.enProceso}</ButtonEstado>
                    <ButtonEstado>{childrenButton.completado}</ButtonEstado>     
                </div>
                <div>
                    <ul className="list-disc list-inside mb-2">
                        {
                            orden.comentarios.map((comentario) => (
                                <li key={comentario.id}>{comentario.texto}</li>
                            ))
                        }

                    </ul>
                </div>
            </div>
        </div> */}
        <div className='max-w-sm bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700 p-2'>
            <a>
                <img className='rounded-t-lg' src={orden.image ? `${orden.image.secure_url}` : 'avatar.png'} alt="imagen de la tarea" />
            </a>
            <div className='p-5 bg-blue-100'>
                <h3 className="text-lg font-semibold">{orden.description}</h3>
                <p className="text-sm text-gray-600">Número de Orden: {orden.numeroOrden}</p>
                    <ButtonEstado>{'Ver mas'}</ButtonEstado>
            </div>
        </div>
    </>
  
  )
}

TaskCard.propTypes = {
    orden: propTypes.shape({
        image: propTypes.oneOfType([
            propTypes.string,
            propTypes.shape({
                secure_url: propTypes.string
            })
        ]),
        numeroOrden: propTypes.string,
        fechaCreacion: propTypes.string,
        description: propTypes.string,
        remitente: propTypes.string,
        estado: propTypes.string,
        prioridad: propTypes.string,
        comentarios: propTypes.string,
        id: propTypes.number
    }).isRequired
}




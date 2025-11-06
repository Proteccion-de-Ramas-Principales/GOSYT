// import OrdenesTareas from "../models/orden.tareas";
// import { User } from "../models/user.model";





// // Controlador para manejar las operaciones de las órdenes de tareas
// class OrdenTareaDemoController {
//     // Método para crear una nueva orden de tarea
//     async createOrdenTarea(req, res){
//         console.log('Inicio createOrdenTarea - req.body:', req.body);

//         try {
//             console.log('Datos recibidos:', req.body);
//             const { numeroOrden, description, remitente, destinarioEmail, estado, prioridad, comentarios } = req.body;
             

//             // Validaciones básicas
//             if (!numeroOrden || !description || !remitente || !destinarioEmail || !estado || !prioridad) {
//                 console.log('Faltan datos necesarios');
//                 return res.status(400).json({ message: 'Faltan datos necesarios' });
//             }
//             // verificar que el destinario sea empleado
        
//             const empleadoEcontrados = await User.findOne(destinarioEmail);
//             const empleado = empleadoEcontrados > 0 ? empleadoEcontrados[0] : null;
//             console.log('observando', empleado)

//             if(!empleado){
//                 console.log('El destinario no esta en la base de datos');
//                 return res.status(400).json({ message: 'El destinario no es un empleado de la empresa'})
//             }
//             if(empleado.rol !== 'empleado'){
//                 console.log('destinario no es empleado');
//                 return res.status(400).json({ message: 'El destinario no es un empleado'})
//             }

//             console.log('Antes de crear la orden de tarea');
//             const ordenTareaData = {
//                 numeroOrden,
//                 description,
//                 remitente,
//                 destinarioEmail,
//                 estado,
//                 prioridad,
//                 comentarios: comentarios || []
//             }
//             console.log('Datos a guardar en DB:', ordenTareaData);
//             const ordenTareaCreada = await OrdenesTareas.create(ordenTareaData);
//             console.log('Orden de tarea creada en la base de datos:', ordenTareaCreada);

//             res.status(201).json({ordenTarea: ordenTareaCreada});
//             console.log('Respuesta enviada correctamente');
            
//         } catch (error) {
//             console.error('Error creating orden tarea:', error);
//             res.status(500).json({ message: 'Internal Server Error' });
            
//         }
//     }
// }


// export default new OrdenTareaDemoController();
// // Exporta una instancia del controlador para usar en las rutas
// // Puedes agregar más métodos aquí para manejar otras operaciones como obtener, actualizar, eliminar órdenes de tareas
// // Por ejemplo, podrías agregar métodos para obtener todas las órdenes de tareas, actualizar una orden
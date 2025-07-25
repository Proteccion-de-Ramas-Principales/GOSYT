import mongoose from "mongoose";
import OrdenesTareas from "../models/ordenes.tareas.js";




// Controlador para manejar las operaciones de las órdenes de tareas
class OrdenTareaController {
    // Método para crear una nueva orden de tarea
    async createOrdenTarea(req, res){
        console.log('Inicio createOrdenTarea - req.body:', req.body);

        try {
            console.log('Datos recibidos:', req.body);
            const { numeroOrden, description, remitente, destinario, estado, prioridad, comentarios } = req.body;
            // Validaciones básicas
            if (!numeroOrden || !description || !remitente || !destinario || !estado || !prioridad) {
                console.log('Faltan datos necesarios');
                return res.status(400).json({ message: 'Faltan datos necesarios' });
            }
            console.log('Antes de crear la orden de tarea');
            const ordenTareaData = {
                numeroOrden,
                description,
                remitente,
                destinario,
                estado,
                prioridad,
                comentarios: comentarios || []
            }
            console.log('Datos a guardar en DB:', ordenTareaData);
            const ordenTareaCreada = await OrdenesTareas.create(ordenTareaData);
            console.log('Orden de tarea creada en la base de datos:', ordenTareaCreada);

            res.status(201).json({ordenTarea: ordenTareaCreada});
            console.log('Respuesta enviada correctamente');
            
        } catch (error) {
            console.error('Error creating orden tarea:', error);
            res.status(500).json({ message: 'Internal Server Error' });
            
        }
    }
}


export default new OrdenTareaController();
// Exporta una instancia del controlador para usar en las rutas
// Puedes agregar más métodos aquí para manejar otras operaciones como obtener, actualizar, eliminar órdenes de tareas
// Por ejemplo, podrías agregar métodos para obtener todas las órdenes de tareas, actualizar una orden
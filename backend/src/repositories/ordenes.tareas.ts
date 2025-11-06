import OrdenesTareas from '../models/orden.tareas.js';


class OrdenesTareasModelo{
    //Metodo para crear una nueva orden de tareas
    async create (ordenTareas){
        return await OrdenesTareas.create(ordenTareas);
    }
    // Metodo para buscar una orden de tareas por id 
    async findById(id) {
        return await OrdenesTareas.findById(id);
    }
    // Metodo para buscar todad las ordenes de tareas
    async findAll() {
        return await OrdenesTareas.find();
    }
    // Metodo para actualizar una orden de tareas por id 
    async update(id, data) {
        return await OrdenesTareas.findByIdAndUpdate(id, data, { new: true });
    }
    // Meotodo para eliminar una orden de tareas por id 
    async delete(id) {
        return await OrdenesTareas.findByIdAndDelete(id);
    }

    // Metodo obtener ordenes de tarea por empleado el empleado es el que va consultar las ordenes de tarea
    async findByEmpleado(email) {
        return await OrdenesTareas.find({destinarioEmail: email});
    }
}


export default new OrdenesTareasModelo();
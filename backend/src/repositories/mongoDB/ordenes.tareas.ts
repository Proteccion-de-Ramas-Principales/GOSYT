import OrdenesTareas from '../../models/mongoDB/orden.tareas.js';


class OrdenesTareasModelo{
    //Metodo para crear una nueva orden de tareas
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async create (ordenTareas: Record<string, any>){
        return await OrdenesTareas.create(ordenTareas);
    }
    // Metodo para buscar una orden de tareas por id 
    async findById(id: string) {
        return await OrdenesTareas.findById(id);
    }
    // Metodo para buscar todad las ordenes de tareas
    async findAll() {
        return await OrdenesTareas.find();
    }
    // Metodo para actualizar una orden de tareas por id 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(id: string, data: Record<string, any>) {
        return await OrdenesTareas.findByIdAndUpdate(id, data, { new: true });
    }
    // Meotodo para eliminar una orden de tareas por id 
    async delete(id: string) {
        return await OrdenesTareas.findByIdAndDelete(id);
    }

    // Metodo obtener ordenes de tarea por empleado
    async findByEmpleado(email: string) {
        return await OrdenesTareas.find({destinarioEmail: email});
    }
}


export default new OrdenesTareasModelo();
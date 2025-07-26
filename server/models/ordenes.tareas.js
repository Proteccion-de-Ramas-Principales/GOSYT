import mongoose from "mongoose";
import OrdenesTareas from '../shemas/orden.tareas.js';
import ordenTarea from "../controllers/orden.Tarea.js";

class OrdenesTareasModelo{
    async create (ordenTareas){
        return await OrdenesTareas.create(ordenTareas);
    }

    async findById(id) {
        return await OrdenesTareas.findById(id);
    }

    async findAll() {
        return await OrdenesTareas.find();
    }

    async update(id, data) {
        return await OrdenesTareas.findByIdAndUpdate(id, data, { new: true });
    }

    async delete(id) {
        return await OrdenesTareas.findByIdAndDelete(id);
    }

    // metodo obtener ordenes de tarea por empleado el empleado es el que va consultar las ordenes de tarea
    async findByEmpleado(email) {
        return await OrdenesTareas.find({destinarioEmail: email});
    }
}


export default new OrdenesTareasModelo();
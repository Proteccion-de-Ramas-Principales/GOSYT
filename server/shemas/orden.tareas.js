import mongoose from "mongoose";

const ordenesTareasSchema = new mongoose.Schema({
    numeroOrden:{
        type: String,
        required: true,
    },
    description:{
        type: String,
        required: true,
    },
    // Fecha de creación de la orden
    fechaCreacion:{
        type: Date,
        default: Date.now,
    },
    // Id del jefe que creó la orden
    remitente:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Jefe', // Referencia al modelo Jefe
        required: true,
    },
    // Id del empleado asignado a la orden
    destinario:{
        type: mongoose.Schema.Types.ObjectId,   
        ref: 'Empleado', // Referencia al modelo Empleado
        required: true,
    },
    // Estado de la orden (pendiente, en progreso, completada)
    estado:{
        type: String,
        enum: ['pendiente', 'en progreso', 'completada'],
        default: 'pendiente',
    },
    // prioridad de la orden (baja, media, alta)
    prioridad:{
        type: String,
        enum: ['baja', 'media', 'alta'],
        default: 'media',
    },
    comentarios: [{
        fecha:{type: Date, default: Date.now},
        texto: {type: String, required: true},
        remitente: { type: mongoose.Schema.Types.ObjectId, ref: 'Jefe', required: true }
    }]
})

const OrdenesTareas = mongoose.model('OrdenesTareas', ordenesTareasSchema);
export default OrdenesTareas;
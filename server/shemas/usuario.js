import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    apellido: {
        type: String,
        required: true
    },
    edad: {
        type: String,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    cargo: {
        type: String,
        //required: true
    },
    rol: {
        type: String,
        enum: ['empleado', 'jefe'],
        default: 'empleado'
    },
    empleados: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    }],
    image: {
        public_id: String,
        secure_url: String
    }
}, { timestamps: true });

const Usuario = mongoose.model('Usuario', usuarioSchema);
export default Usuario;
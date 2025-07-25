import mongoose from "mongoose";

const jefeSchema = new mongoose.Schema({
    nombre:{
        type: String,
        required: true
    },
    apellido:{
        type: String,
        required: true
    },
    cargo:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        required: true
    },
    empleado:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Empleado'
        }
    ]

}, {timestamps: true}
);

const Jefe = mongoose.model('Jefe', jefeSchema);
export default Jefe;
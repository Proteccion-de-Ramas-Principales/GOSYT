import mongoose from "mongoose";


const empleadoShema = new mongoose.Schema(
    {
        nombre:{
            type:String,
            required: true,
            unique: true
        },
        apellido:{
            type:String,
            required:true
        },
        edad: {
            type:Number,
            required:true
        },
        email:{
            type:String,
            required:true,
            unique:true
        },
        password:{
            type:String,
            required:true
        },
        empleado:{
            type:Boolean,
        },
        image: {
            public_id: String,
            secure_url: String
        }
    },{timestamps:true}
);

const Empleado = mongoose.model('Empleado', empleadoShema);

export default Empleado;

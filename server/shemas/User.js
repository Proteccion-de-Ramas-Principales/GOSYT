import mongoose from 'mongoose'

// Creacion y vinculacion de cada usuario a una empresa y control de los roles

const userSchema= new mongoose.Schema(
    {
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref:"Company",
            required: [true, "El usuario debe pertenecer a una empresa"],
        },
        name:{
            type: String,
            required: [true, "El nombre es obligatorio"],
        },
        email:{
            type: String,
            required: [true, "El correo es obligatorio"],
            lowercase: true,
            unique: true,
        },
        password:{
            type:String,
            required: [true, "La contraseña es obligatoria"],
            minlength: 6,
        },
        role: {
            type: String,
            enum: ['admin', 'jefe', 'tecnico'],
            default: 'tecnico',
        },
    },
    {timestamps: true}
)

export default mongoose.model("User", userSchema)


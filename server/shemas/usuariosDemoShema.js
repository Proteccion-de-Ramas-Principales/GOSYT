import mongoose from 'mongoose'

const UsuarioDemoShema = new mongoose.Schema({
    nombre:{
        type: String,
        required:true
    },
    apellido:{
        type:String,
        required:true
    },
    cargo:{
        type: String,
        enum:['jefe', 'tecnico'],
        default: 'jefe'
    },
    numeroContacto:{
        type: Number,
        required: true,
    },
    emailNormalizado:{
        type:String,
        required:true,
        unique: true,
        trim: true,
        lowercase: true
        
    },
    password:{
        type:String,
        required: true,
    },
    
},
{
    timestamps: true
});

const UsuariosDemoShema = mongoose.model('UsuariosDemoShema', UsuarioDemoShema);

export default UsuariosDemoShema;
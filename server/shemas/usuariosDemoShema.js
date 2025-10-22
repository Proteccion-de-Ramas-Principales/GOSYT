import mongoose from 'mongoose'

const UsuarioDemoShema = new mongoose.Schema({
    nombreUno:{
        type: String,
        required:true
    },
    nombreDos:{
        type: String,
        required:false
    },
    
    apellidoUno:{
        type:String,
        required:true
    },
    apellidoDos:{
        type:String,
        required:false
    },
    cargo:{
        type: String,
        enum:['jefe', 'tecnico'],
        default: 'tecnico'
    },
    avatarUrl:{
        type:String,
        required:false
    },
    avatarPublicId:{
        type:String,
        required:false
    },
    codigoPais:{
        type: String,
        required: true
    },
    telefono:{
        type:String,
        required:true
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

const UsuarioDemo = mongoose.model('UsuarioDemo', UsuarioDemoShema);

export default UsuarioDemo;
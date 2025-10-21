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
    avatarUrl:{
        type:String,
        required:false
    },
    avatarPublicId:{
        type:String,
        required:false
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
import mongoose from 'mongoose'

// const numberTelefonoSchema = new mongoose.Schema({
//     codigoPais:{
//         type: String,
//         required: true
//     },
//     numeroTelefono:{
//         type:String,
//         required: true
//     }
// })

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
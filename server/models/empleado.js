import mongoose from 'mongoose';
import Empleado from '../shemas/empleado.js'

class EmpleadoModelo{
    
    async create(empleado){
        return await Empleado.create(empleado)
    };

    async login(email){
        return await Empleado.findOne({email});
    };

    

    async getAll(){
        return await Empleado.find();
    };


    async getOne(id){
        return await Empleado.findById(id);
    };

    async getFilter(nombre){
        console.log('buscando por:', nombre)
        return await Empleado.find({nombre: new RegExp(nombre, 'i')});
    }

    async update(id, updates){
        return await Empleado.findByIdAndUpdate({ _id: new mongoose.Types.ObjectId(id)}, updates, {new:true, runValidators:true});
    }

    async delete(id){
        return await Empleado.findOneAndDelete( {_id: new mongoose.Types.ObjectId(id)})
    }


}

export default new EmpleadoModelo();
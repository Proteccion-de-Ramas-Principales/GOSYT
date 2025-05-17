import mongoose from 'mongoose';
import User from '../shemas/usuarios.js'

class UserModelo{
    
    async create(usuario){
        return await User.create(usuario)
    };

    async login(nombre){
        return await User.findOne({nombre});
    };

    

    async getAll(){
        return await User.find();
    };


    async getOne(id){
        return await User.findById(id);
    };

    async getFilter(nombre){
        console.log('buscando por:', nombre)
        return await User.find({nombre: new RegExp(nombre, 'i')});
    }

    async update(id, updates){
        return await User.findByIdAndUpdate({ _id: new mongoose.Types.ObjectId(id)}, updates, {new:true, runValidators:true});
    }

    async delete(id){
       return await User.findOneAndDelete( {_id: new mongoose.Types.ObjectId(id)})
    }


}

export default new UserModelo();
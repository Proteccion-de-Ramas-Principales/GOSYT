import mongoose from "mongoose";
import Jefe from '../shemas/jefe.js';


class JefeModelo {
    async create(jefe){
        return await Jefe.create(jefe)
    };

    async login(email){
        return await Jefe.findOne({email});
    };

    

    async getAll(){
        return await Jefe.find();
    };


    async getOne(id){
        return await Jefe.findById(id);
    };

    async getFilter(nombre){
        console.log('buscando por:', nombre)
        return await Jefe.find({nombre: new RegExp(nombre, 'i')});
    }

    async update(id, updates){
        return await Jefe.findByIdAndUpdate({ _id: new mongoose.Types.ObjectId(id)}, updates, {new:true, runValidators:true});
    }

    async delete(id){
        return await Jefe.findOneAndDelete( {_id: new mongoose.Types.ObjectId(id)})
    }
}

export default new JefeModelo();
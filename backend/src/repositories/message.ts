import mongoose from "mongoose";

import Message from "../models/message.js";

class messageModelo {
    async create(message) {
        return await Message.create(message);
    }

    async getAll() {
        return await Message.find();
    }

    async getOne(id) {
        return await Message.findById(id);
    }

    async update(id, updates) {
        return await Message.findByIdAndUpdate(
            { _id: new mongoose.Types.ObjectId(id) },
            updates,
            { new: true, runValidators: true }
        );
    }

    async delete(id) {
        return await Message.findOneAndDelete({ _id: new mongoose.Types.ObjectId(id) });
    }
}

export default new messageModelo();
// This model defines the schema for the 'Message' collection in MongoDB.
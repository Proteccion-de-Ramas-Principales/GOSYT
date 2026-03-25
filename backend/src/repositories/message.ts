import mongoose from "mongoose";

import Message from "../models/mongoDB/message.js";

class messageModelo {
    async create(message: unknown) {
        return await Message.create(message);
    }

    async getAll() {
        return await Message.find();
    }

    async getOne(id: unknown) {
        return await Message.findById(id);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(id: unknown, updates: Record<string, any>) {
        return await Message.findByIdAndUpdate(
            { _id: new mongoose.Types.ObjectId(id as string) },
            { $set: updates },
            { new: true, runValidators: true }
        );
    }

    async delete(id: unknown) {
        return await Message.findOneAndDelete({ _id: new mongoose.Types.ObjectId(id as string) });
    }
}

export default new messageModelo();
// This model defines the schema for the 'Message' collection in MongoDB.
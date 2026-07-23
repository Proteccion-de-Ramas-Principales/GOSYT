import mongoose from "mongoose";

import { ChatMessage } from "../../models/mongoDB/message";

class messageModelo {
    async create(message: unknown) {
        return await ChatMessage.create(message);
    }

    async getAll() {
        return await ChatMessage.find();
    }

    async getOne(id: unknown) {
        return await ChatMessage.findById(id);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async update(id: unknown, updates: Record<string, any>) {
        return await ChatMessage.findByIdAndUpdate(
            { _id: new mongoose.Types.ObjectId(id as string) },
            { $set: updates },
            { new: true, runValidators: true }
        );
    }

    async delete(id: unknown) {
        return await ChatMessage.findOneAndDelete({ _id: new mongoose.Types.ObjectId(id as string) });
    }
}

export default new messageModelo();
// This model defines the schema for the 'Message' collection in MongoDB.
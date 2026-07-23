
//Modelo para crear empresa

import {Schema, model, Document, Types} from "mongoose";

export interface ICompany extends Document {
    _id: Types.ObjectId,
    name: String;
    createdAt: Date;
    updatedAt: Date;
};

const companySchema: Schema<ICompany> = new Schema<ICompany>(
    {
        name:{
            type: String,
            required:true,
            trim:true,
            unique:true,
        },
    },
    {
        timestamps: true,
    }
);

export const Company =  model<ICompany>("Company", companySchema);
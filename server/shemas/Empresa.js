
//Modelo para crear empresa

import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "El nombre de la empresa es obligatorio"],
            unique: true,
            trim: true,
        },
        logoUrl:{
            type:String,
            default: "",
        },
        createdAt:{
            type: Date,
            default: Date.now,
        },
    },
    {versionKey: false}
)

export default mongoose.model("Company", companySchema);
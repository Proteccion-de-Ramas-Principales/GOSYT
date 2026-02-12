import { Schema, model, Document, Types } from 'mongoose'
import bcrypt from 'bcryptjs'
// Creacion y vinculacion de cada usuario a una empresa y control de los roles

export interface IUser extends Document {
    _id: Types.ObjectId,
    firstName: string;
    secondName?: string;
    firstLastName: string;
    secondLastName?: string;
    email: string;
    password: string;
    role: "administrador" | "jefe" | "tecnico";
    telefono?: string;
    codigoPais?: string;
    avatar?: string;
    avatarPublicId?: string,
    company: Types.ObjectId, // nombre de la empresa
    createBy?: Types.ObjectId, // usuario que crea
    createdAt: Date;
    updateAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        firstName: { type: String, required: true },
        secondLastName: { type: String },
        firstLastName: { type: String, required: true },
        secondName: { type: String },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true, minLength: 6 },
        role: {
            type: String,
            enum: ["administrador", "jefe", "tecnico"],
            default: "tecnico",
        },
        telefono: { type: String },
        codigoPais: { type: String },
        avatar: { type: String },
        avatarPublicId: { type: String },
        company: {
            type: Schema.Types.ObjectId,
            ref: "Company" // referencia al modelo de empresa
        },
        createBy: {
            type: Schema.Types.ObjectId,
            ref: "User" //referencia al usuario po Ej: Adm cuien crea usuarios 
        },

    },
    { timestamps: true }
);

// Metodo para comparar contraseñas
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    return await bcrypt.compare(candidatePassword, this.password);
};




export const User = model<IUser>("User", userSchema);



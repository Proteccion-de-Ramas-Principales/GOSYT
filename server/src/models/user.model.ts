import {Schema, model, Document, Types} from 'mongoose'

// Creacion y vinculacion de cada usuario a una empresa y control de los roles

export interface IUser extends Document{
    _id:Types.ObjectId,
    company: Types.ObjectId;
    firstName: string;
    secondName?: string;
    firstLastName: string;
    secondLastName?: string;
    email: string;
    password: string;
    role: "admin" | "jefe" | "tecnico";
    telefono?: string;
    codigoPais?: string;
    avatar?: string;
    avatarPublicId?: string,
    createdAt: Date;
    updateAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        company:{
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        firstName:{type: String, required: true},
        secondLastName:{type: String},
        firstLastName:{type: String, required: true},
        secondName:{type: String},
        email:{type: String, required: true, unique: true, lowercase: true},
        password:{type:String, required:true, minLength: 6},
        role:{
            type:String,
            enum: ["admin", "jefe", "tecnico"],
            default: "tecnico",
        },
        telefono:{ type: String},
        codigoPais:{type: String},
        avatar:{type: String},
        avatarPublicId: {type: String},

    },
    {timestamps: true}
);

export const User = model<IUser>("User", userSchema);



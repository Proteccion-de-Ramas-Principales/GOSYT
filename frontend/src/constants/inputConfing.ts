

export const INPUT_CONFIG = {
    firstName: {
        name: "firstName",
        label: "Primer nombre",
        placeholder: "Ej. Juan",
        type: "text",
        required: false,
    },
    secondName:{
        name: "secondName",
        label: "Segundo nombre",
        placeholder: "Ej. Pablo",
        type: "text",
        required: false,
    },
    firstLastName: {
        name: "firstLastName",
        label: "Primer apellido",
        placeholder: "Ej. Pérez",
        type: "text",
        required: false,
    },
    secondLastName: {
        name: "secondLastName",
        label: "Segundo apellido",
        placeholder: "Ej. Gómez",
        type: "text",
        required: false,
    },
    role:{
        name: "role",
        label: "Cargo/Rol",
        placeholder: "Jefe/Tecnico",
        type: "text",
        required: false,

    },
    email: {
        name: "email",
        label: "Correo electrónico",
        placeholder: "usuario@correo.com",
        type: "email",
        required: false,
    },
    telefono: {
        name: "telefono",
        label: "Teléfono",
        placeholder: "+57 312 123 4567",
        type: "tel",
        required: false,
    },
    password: {
        name: "password",
        label: "Contraseña",
        placeholder: "••••••••",
        type: "password",
        required: false,
        autocompleted: "current-password",
    },
    avatar: {
        name: "avatar",
        label: "Avatar",
        type: "file",
        required: false,
    },
} as const;

export type InputName = keyof typeof INPUT_CONFIG;
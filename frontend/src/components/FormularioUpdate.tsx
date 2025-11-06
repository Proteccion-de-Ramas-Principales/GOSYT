import React, { useEffect, useState } from "react";
import { RiEdit2Line } from "react-icons/ri";
import { useAuth } from "../contexts/AuthContexts";
import { useAuthApi } from "../hooks/UseAuthApi";
import { INPUT_CONFIG } from "../constants/inputConfing";
import DetailProfile from "./DetailProfile";
import { FormEmpleado } from "./FormEmpleado";






// //Definir nombres de inputs de forma segura y reutilizable
// const INPUT_NAMES ={
//     firstName: "firstName",
//     secondName : "secondName",
//     firstLastName: "firstLastName",
//     secondLastName: "secondLastName",
//     role: "role",
//     codigoPais: "codigoPais",
//     telefono: "telefono",
//     email: "email",
//     password: "password",
//     avatar: "avatar",
// }


// // ✅ 1. Tipado del formulario
// interface FormState{
//         firstName:string;
//         secondName: string;
//         firstLastName: string;
//         secondLastName: string;
//         role: string;
//         codigoPais: string;
//         telefono: string;
//         email: string;
//         password: string;
//         avatar: string | File | null;

// }

interface FormState{
    [key: string]: string | File | null;
}


export default function FormularioUpdate() {
    const { user, setUser } = useAuth();

    // Formulario unificado
    // ✅ 2. Estado inicial del form (puede venir vacío si user no está cargado aún) 
    const [form, setForm] = useState<FormState>({});
    const [loading, setLoading] = useState<boolean>(false);

   // Cargar el usuario inicial cuando cambie el usuario contexto
   // ✅ 3. Sincroniza el form si el user cambia (por ejemplo, después de actualizar perfil o login)
    // useEffect(()=>{
    //     if(user){
    //         setForm((f) => ({
    //             ...f,
    //             firstName: user.firstName ?? "",
    //             secondName: user.secondName ?? "",
    //             firstLastName: user.firstLastName ?? "",
    //             secondLastName: user.secondLastName ?? "",
    //             role: user.role ?? "",
    //             codigoPais: user.codigoPais ?? "",
    //             telefono: user.telefono ?? "",
    //             email: user.email ?? "",
    //             avatar: user.avatar ?? "",
    //         }));
    //     }
    // },[user]);



    // // Cambios en inputs de textos
    // const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const {name, value} = e.target;

    //     setForm((prev) => ({
    //         ...prev,
    //         [name]: value
    //     }));
    // };

    // validar archivo avatar
    //  // ✅ 4. Manejo de archivos
    // const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const file = e.target.files?.[0];
    //     if(file){
    //         setAvatarFile(file)
    //         setForm((prev) => ({...prev, avatar: file}))
    //     } 
    // }

    // const id = user?._id;
    //     if (!id) {
    //         console.warn("El usuario no tiene ID, no se puede actualizar");
    //         setLoading(false);
    //         return;
    //     }//🔹Seguridad extra si no viene _id del user
  

    
    //  // ✅ 5. Evento del submit enviando al bakend
    // const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>  {
    //     e.preventDefault();

    //     console.log("me distes click");
    //     setLoading(true);
        
    //     const id = user?._id;
    //     if (!id) {
    //         console.warn("El usuario no tiene ID, no se puede actualizar");
    //         setLoading(false);
    //         return;
    //     }//🔹Seguridad extra si no viene _id del user


    //     const formData = new FormData();
        
    //     // 🔹 ingreso de campos al formDato clasico
    //     // formData.append("firstName", form.firstName);
    //     // formData.append("secondName", form.secondName);
    //     // formData.append("firstLastName", form.firstLastName);
    //     // formData.append("secondLastName", form.secondLastName);
    //     // formData.append("role", form.role);
    //     // formData.append("codigoPais", form.codigoPais);
    //     // formData.append("telefono", form.telefono);
    //     // formData.append("email", form.email);

    //     //🔹 ingreso de campos al formData dinamicamente 

    //     Object.entries(form).forEach(([key, value]) => {   
    //         if (value instanceof File){
    //             formData.append(key, value);
    //         } else if (typeof value === "string" && value.trim() != ""){
    //             formData.append(key, value);
    //         }
    //     });


    //     //🔹 Test para consola 
    //     console.log("form.avatar:", form.avatar);
    //     console.log("Es File:", form.avatar instanceof File);
    //     console.log("formdata para enviar; ", [...formData.entries()])
        
    //     // 🔹 Añadir avatar si se cambió
    //     //if(avatarFile) formData.append("avatar", avatarFile)
        
    //     // // 🔹 Añadir contraseña si se cambió
    //     // if (form.password && form.password.trim() != "") formData.append("password", form.password);
        
    //     try {

    //         const response = await actualizarPerfil(
    //             id, 
    //             formData, 
    //             {
    //                 success: "Perfil actualizado con exito",
    //                 errorTitle: "Error al actualizar el perfil",
    //             });

    //         // Tet de prueba    
    //         console.log("enviando response", response);

    //         // la API devolvera el ususario actualizado en response.data.user
    //         const updatedUser = response?.user

    //         //Actulizar contexto global
    //         if(updatedUser){
    //             setUser(updatedUser);
    //         };

    //         // test de preueba
    //         console.log("Perfil actualizado con exito", updatedUser)
    //     } catch (error) {
    //         console.error("Error al actualizar el perfil:", error);
    //     }finally{
    //         setLoading(false)
    //     }
    // };
    // // ✅ 6. Verificación si el usuario aún no está disponible
    // if(!user){
    //     return (
    //         <div className="flex justify-center items-center h-64 text-white">
    //             <p>Cargando información del usuario...</p>
    //         </div>
    //     );
    // };
    

    return (
    <>
        {/* // Avatar carga de imagen y informacion de perfil */}
        <div className="flex items-center mb-8   gap-3 max-[640px]:flex max-[640px]:flex-col max-[640px]:p-4 ">
            <div className="w-1/4">
                <p className="text-gray-500 text-2xl font-bold">
                    Avatar
                </p>
            </div>
            <div className=" lg:w-2xs max-[640px]:m-auto ">
                <div className="relative mb-2">
                            <img 
                                src={
                                    user?.avatar ? user.avatar : "./public/avatarsinperfil.jpg"
                                }
                                alt={user?.firstName}
                                className='w-40 h-40 h6 object-cover rounded-full '
                            /> 
                </div>
                    <p className="text-gray-500 text-sm">file types: png, jpg, jpeg.</p>
            </div>

            {/* // Card detalles de perfil */}
            <DetailProfile/>

        </div>

        <hr className="my-8 border-gray-800/30 " />                             
        
            <FormEmpleado
                mode="edit"
            />
        <hr className="my-8 border-gray-800/30 " />           
    </>
    );
}

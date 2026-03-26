import React, { useState, useRef } from "react"
import {useServices} from '@/features/employees/hooks/useUsers'
import { showErrorDialog } from "@/services/swal";

export default function UploadEmployees() {
    const { createEmployeesMassive} = useServices();
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if(selectedFile){
            setFile(selectedFile);
            console.log(selectedFile);
        }
    }

    const handleCancel = () => {
        setFile(null);
        if(fileInputRef.current){
            fileInputRef.current.value= "";
        }
    }

    const handleUploadFile = async () => {
        if(!file){
            showErrorDialog(
                "Error",
                "No se selecciono ningun archivo"
            );
            return;
        }

        const response = await createEmployeesMassive(file);
        if(response?.ok){
            setFile(null);

        }
    };

    console.log("Archivo seleccionado", file);
   
    return (
        <>
            {/* Header Section - Controles principales  className="  w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)] */}
            <section className="w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)]">
                {/* Container principal con diseño responsivo */}
                <div className="flex flex-col gap-4 sm:gap-6">

                {/* Botones de acción */}
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                        <div className=" bg-brand-card backdrop-blur-sm p-4 rounded-2xl flex flex-col gap-3">
                            <div>
                                <p>¡Si no tienes personal registrado, puedes descargar la plantilla para subirlo!</p><br />
                                <p>si ya tienes personal registrado, puedes descargar la plantilla para actualizarlo</p>
                            </div>
                            <button
                                className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-card font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                            >
                                Descargar plantilla
                            </button>
                            <label htmlFor="file"
                                className="sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-card text-center font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                                
                            >
                                <input 
                                    id="file"
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx, .csv"  
                                    className="hidden"
                                    onChange={handleFileChange}

                                /> 
                                  <span className="text-brand-card font-bold">Cargar plantilla de Empleados</span>
                            </label>
                        </div>
                    </div>
                </div>
            </section>
            {/* mostrar un modal para subir el archivo */}
            {file && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
                    <div className="bg-brand-card border-2 border-brand-accent w-2xl py-5 px-5 rounded-2xl flex flex-col gap-2">      
                        <p className="text-brand-text-muted">Archivo seleccionado: {file.name}</p>
                        <button
                          onClick={handleUploadFile}
                          className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-light text-brand-card font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl "
                        >
                          Subir
                        </button>
                        <button
                          onClick={handleCancel}
                          className="sm:flex-none sm:min-w-[200px] px-6 py-3 bg-red-500 text-brand-card font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
                        >
                          Cancelar
                        </button>
                    </div>     
                </div>
            )}
        </>
    )
}

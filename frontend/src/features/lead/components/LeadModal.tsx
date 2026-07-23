import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react'; // Ícono para cerra
import { showSuccessToast } from '@/services/alert';
import { useLead } from '../hooks/useLead';
import LeadConfirm from './LeadConfirm';


interface LeadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function LeadModal({ isOpen, onClose }: LeadModalProps) {
    const { handleCreateLead, loading} = useLead();
    const [isOpenLeadConfirm, setIsOpenLeadConfirm] = useState<boolean>(false);


    const resetForm = () => {
        setFormData({
            nombre:"",
            correo:"",
            celular:"",
            empresa:"",
            codigoPais:"+57"
        })
    }

    // Aquí pondrás tus estados para el formulario
    const [formData, setFormData] = useState({
        nombre: '',
        correo: '',
        celular: '',
        empresa: '',
        codigoPais: '+57'
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {

            const response = await handleCreateLead(formData);
            console.log('response del registro del lead', response);

            if(response?.success){
                // Guardar el correo en localStorage usando directamente el que el usuario digitó
                localStorage.setItem('lead_email', response.data?.lead?.correo);
                //console.log("Correo guardado en local:", response.data.lead.correo);

                showSuccessToast(`${response.message}`);
                setTimeout(() => {
                    setIsOpenLeadConfirm(true);
                }, 1000); 
            }
            
        } catch (error: any) {
            showSuccessToast(error.message)
        }
    }


    // Si no está abierto, no renderizamos nada
    if (!isOpen) return null; 
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">

            {/** Modal de confirmacion de Envio de Codigo */} 
            <LeadConfirm 
                isOpen={isOpenLeadConfirm} 
                onClose={() => setIsOpenLeadConfirm(false)}
                onCleanForm={resetForm}  
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md bg-brand border border-border/80 rounded-2xl shadow-2xl p-6"
            >

                {/* Botón de cerrar */}
                <button
                    onClick={onClose}
                    className="absolute bg-dark rounded-full p-2 top-4 right-4 text-gray-200 cursor-pointer hover:text-white"
                >
                    <X className="size-5" />
                </button>

                {/* Logo de Gosyt y titulo del modal*/}
                <div className='flex flex-col justify-center items-center'>
                    <img
                        src="/gosytLogo.png"
                        alt="logo-gosyt"
                        className='w-20 mb-2'
                    />
                    <h2 className="text-2xl font-bold text-white mb-2">Solicitar Acceso</h2>
                </div>

                <p className="text-sm text-muted mb-6">
                    Déjanos tus datos y te contactaremos para crear tu espacio de trabajo.
                </p>

                {/*Formulario para Solicitar Demo*/}
                <form className="space-y-4" onSubmit={handleSubmit}>

                    {/* Inputs (Refactorizarlos para un feature en el futuro)*/}
                    <div>
                        <label htmlFor='nombre' className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                        <input
                            id='nombre'
                            name='nombre'
                            value={formData.nombre}
                            onChange={handleInputChange}
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Tu nombre completo"
                        />
                    </div>

                    <div>
                        <label htmlFor='correo' className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
                        <input
                            id='correo'
                            name='correo'
                            value={formData.correo}
                            onChange={handleInputChange}
                            type="email"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Correo electronico"
                        />
                    </div>

                    <div>
                        <label htmlFor='celular' className="block text-sm font-medium text-gray-700 mb-1">Número de celular</label>
                        <div className='mb-1 w-1/3'>
                            <select
                            value={formData.codigoPais}
                                name="codigo-pais" id="codigo-pais"
                                onChange={(e) => setFormData((prev) => ({ ...prev, codigoPais: e.target.value }))}
                                className='w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors'
                            >
                                <option value="+1">USA</option>
                                <option value="+52">MEXICO</option>
                                <option value="+57">COLOMBIA</option>
                                <option value="+54">ARGENTINA</option>
                                <option value="+55">BRASIL</option>
                                <option value="+56">CHILE</option>
                                <option value="+51">PERU</option>
                                <option value="+53">CUBA</option>
                                <option value="+58">VENEZUELA</option>
                                <option value="+591">BOLIVIA</option>
                                <option value="+593">ECUADOR</option>
                                <option value="+595">PARAGUAY</option>
                            </select>
                        </div>
                        <input
                            id='celular'
                            name='celular'
                            value={formData.celular}
                            onChange={handleInputChange}
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Numero celular"
                        />
                    </div>

                    <div>
                        <label htmlFor='empresa' className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                        <input
                            id='empresa'
                            name='empresa'
                            value={formData.empresa}
                            onChange={handleInputChange}
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Nombre de tu empresa"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full mt-6 bg-dark text-white font-semibold py-2 rounded-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? 'Enviando...' : 'Enviar Solicitud'}

                    </button>
                </form>
            </motion.div> 
        </div>
    );
}

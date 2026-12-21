import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react'; // Ícono para cerra
import { showErrorToast, showSuccessToast } from '@/services/alert';
import { useLead } from '../hooks/useLead';
import LeadConfirm from './LeadConfirm';


interface LeadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function LeadModal({ isOpen, onClose }: LeadModalProps) {
    const { handleCreateLead, loading} = useLead();
    const [isOpenLeadConfirm, setIsOpenLeadConfirm] = useState<boolean>(false);
    const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);

    // Estado para el formulario
    const [formData, setFormData] = useState({
        name:"",
        email:"",
        codeCountry:"+57",
        phoneNumber:"",
        company:"",
    });

    // Funcion para limpiar el formulario
    const resetForm = () => {
        setFormData({
            name:"",
            email:"",
            codeCountry:"+57",
            phoneNumber:"",
            company:"",
        });
        setAcceptedTerms(false);
    }

    // Funcion para manejar cambios en el fomrulario
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const nextValue = name === "phoneNumber" ? value.replace(/\D/g, "").slice(0, 15) : value;
        setFormData((prev) => ({ ...prev, [name]: nextValue }));
    }

    

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!acceptedTerms) {
            showErrorToast(
                "Aceptación requerida",
                "Debes aceptar los Términos y Condiciones y la Política de Privacidad."
            );
            return;
        }
        if (!/^\d{7,15}$/.test(formData.phoneNumber.trim())) {
            showErrorToast("Número inválido", "El número celular debe tener entre 7 y 15 dígitos.");
            return;
        }
        try {

            const response = await handleCreateLead(formData);
            console.log('response del registro del lead', response);

            if(response?.success){
                // Guardar el correo en localStorage usando directamente el que el usuario digitó
                localStorage.setItem('lead_email', response.data?.lead?.email);
        
                showSuccessToast(`${response.message}`);
                setTimeout(() => {
                    setIsOpenLeadConfirm(true);
                }, 1000); 
            }else{
                showErrorToast("Error", response.message || "Error al registrarse.");
            }
            
        } catch (error: unknown) {
            if(error instanceof Error){
                showErrorToast("Error", error.message);
            }else{
                showErrorToast("Error ", "Error al Registrar");
            }
        }
    }


    // Si no está abierto, no renderizamos nada
    if (!isOpen) return null;

    // Mostrar únicamente el modal de confirmación cuando corresponda (sin superponer ambos)
    if (isOpenLeadConfirm) {
        return (
            <LeadConfirm
                isOpen={true}
                onClose={() => setIsOpenLeadConfirm(false)}
                onCleanForm={() => {
                    resetForm();
                    onClose();
                }}
            />
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">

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
                        src="/gosyt.png"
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
                        <label htmlFor='name' className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                        <input
                            id='name'
                            name='name'
                            value={formData.name}
                            onChange={handleInputChange}
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Tu nombre completo"
                        />
                    </div>

                    <div>
                        <label htmlFor='email' className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
                        <input
                            id='email'
                            name='email'
                            value={formData.email}
                            onChange={handleInputChange}
                            type="email"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Correo electronico"
                        />
                    </div>

                    <div>
                        <div className='mb-1 w-1/3'>
                            <label htmlFor='codeCountry' className="block text-sm font-medium text-gray-700 mb-1">Código pais</label>
                            <select
                            value={formData.codeCountry}
                                name="codeCountry" 
                                id="codeCountry"
                                onChange={(e) => setFormData((prev) => ({ ...prev, codeCountry: e.target.value }))}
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
                        <label htmlFor='phoneNumber' className="block text-sm font-medium text-gray-700 mb-1">Número celular</label>
                        <input
                            id='phoneNumber'
                            name='phoneNumber'
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]{7,15}"
                            maxLength={15}
                            title="Ingresa entre 7 y 15 dígitos numéricos"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Número celular (solo dígitos)"
                        />
                    </div>

                    <div>
                        <label htmlFor='company' className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                        <input
                            id='company'
                            name='company'
                            value={formData.company}
                            onChange={handleInputChange}
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-white border border-gray-700 rounded-lg text-dark focus:outline-none focus:border-brand transition-colors"
                            placeholder="Nombre de tu empresa"
                        />
                    </div>

                    <div className="flex items-start gap-2.5 pt-2">
                        <input
                            id="accept-terms"
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            required
                            className="mt-0.5 size-4 rounded border-gray-400 text-brand focus:ring-brand cursor-pointer"
                        />
                        <label htmlFor="accept-terms" className="text-xs text-gray-700 leading-snug cursor-pointer">
                            Declaro que mis datos son reales y acepto los{" "}
                            <Link
                                to="/terminos"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-brand underline hover:opacity-80"
                            >
                                Términos y Condiciones
                            </Link>{" "}
                            y la{" "}
                            <Link
                                to="/privacidad"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-brand underline hover:opacity-80"
                            >
                                Política de Privacidad
                            </Link>
                            .
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="w-full mt-4 bg-dark text-white font-semibold py-2.5 rounded-lg hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || !acceptedTerms}
                    >
                        {loading ? 'Enviando...' : 'Enviar Solicitud'}

                    </button>
                </form>
            </motion.div> 
        </div>
    );
}

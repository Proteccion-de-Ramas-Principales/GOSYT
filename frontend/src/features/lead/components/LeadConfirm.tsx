import { motion } from "framer-motion";
import React, { useRef, useState, useEffect } from "react";
import { X } from "lucide-react";
import { useLead } from "../hooks/useLead";
import { showSuccessToast } from "@/services/alert";

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCleanForm: () => void;
}

export default function LeadConfirm({ isOpen, onClose, onCleanForm }: LeadModalProps) {
  const { handleVerify, handleResendVerifiCode, loading } = useLead();
  const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);


  // EFECTO: Temporizador de Reenvío de Código
  useEffect(() => {
    if (!isOpen) return; // No iniciar timer si el modal está cerrado
    if (secondsLeft <= 0) return;

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    // Limpieza al desmontar el componente o reiniciarse el timer
    return () => clearInterval(intervalId);
  }, [secondsLeft, isOpen]);

  // EFECTO: Auto-enfocar el siguiente input vacío o el último si ya están los 6
  useEffect(() => {
    const findFirstEmpty = code.findIndex((digit) => digit === "");

    if (findFirstEmpty >= 0 && findFirstEmpty <= 5) {
      inputRefs.current[findFirstEmpty]?.focus();
    } else if (code.every((digit) => digit !== "")) {
      requestAnimationFrame(() => {
        inputRefs.current[5]?.focus();
      });
    }
  }, [code]);

  // CONTROLADOR: Cambio en los inputs individuales (incluye autocompletado OTP)
  const handleOnChange = (index: number, value: string) => {
    // Permitir borrar (si el valor viene vacío)
    if (value === "") {
      const newCode = [...code];
      newCode[index] = "";
      setCode(newCode);
      return;
    }

    const digits = value.replace(/\D/g, "");
    if (!digits) return;

    // Si el navegador/teclado autocompleta los 6 dígitos de golpe
    if (digits.length >= 6) {
      setCode(digits.slice(0, 6).split(""));
      return;
    }

    const lastChar = digits.slice(-1);
    const newCode = [...code];
    newCode[index] = lastChar;
    setCode(newCode);
  };

  // CONTROLADOR: Teclas físicas (Retroceso)
  const handleOnKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    // Borrar el input anterior al presionar Retroceso si el actual está vacío
    if (event.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // CONTROLADOR: Pegar código completo (Paste)
  const handleOnPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault(); // Evitar comportamiento de pegado nativo
    const digits = event.clipboardData.getData("text").replace(/\D/g, "");

    if (digits.length < 6) return;

    setCode(digits.slice(0, 6).split(""));
  };
  
  //ACCION: enviar codigo de vereficacion
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const verificationCode  = code.join("");
    
    try {
      const storedEmail = localStorage.getItem('lead_email') || "";
      const response = await handleVerify({
        email: storedEmail,
        verificationCode: verificationCode
      });
      if(response?.success){
        localStorage.removeItem('lead_email');
        //console.log("codigo de veriricacion exitoso: ", response.message)
        showSuccessToast(`${response?.message}`);
        onClose();
        onCleanForm();
      }
      
    } catch (error) {
      console.error("Error al veirificar el codigo: ", error);
    } finally {
      setCode(["", "", "", "", "", ""]);
    }
  }

  // ACCIÓN: Reenviar código
  const handleResendCode = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); 
    if (secondsLeft > 0) return; // Bloquear si el temporizador no ha terminado

    try {
      const storedEmail = localStorage.getItem('lead_email') || "";
      const response = await handleResendVerifiCode({email: storedEmail});
      console.log("respuesta de reenvio: ", response)
      if(response?.success){
        showSuccessToast(`${response?.message}`);
      }
    } catch (error) {
      console.error('Error al enviar el codigo de confirmacion: ', error);
    }

    // Lógica para enviar correo de reenvío aquí...
    console.log("Reenviando código...");
    
    // Reiniciamos el temporizador a 60 segundos
    setSecondsLeft(30);
  };

  if (!isOpen) return null;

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

        <div className="flex flex-col justify-center items-center">
          <img
            src="/verifygmail.png"
            alt="verify-gmail"
            className="w-60 rounded-xl"
          />
          <p className="mb-2 text-2xl font-extrabold text-dark">
            Verifica tu correo electrónico
          </p>
          <p className="mb-2 text-sm font-medium text-center">
            Enviamos un código de 6 dígitos a tu correo electrónico
          </p>
        </div>

        <form className="w-full" onSubmit={handleSubmit}>
          <div className="flex justify-between mt-6 gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                className="w-1/6 bg-gray-300 text-center text-2xl text-dark py-2 border border-gray-500 rounded-lg focus:outline-none focus:border-brand transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                maxLength={1}
                value={code[index]}
                onChange={(e) => handleOnChange(index, e.target.value)}
                onKeyDown={(e) => handleOnKeyDown(index, e)}
                onPaste={handleOnPaste}
                // Deshabilitar input si el anterior está vacío para forzar orden
                disabled={index > 0 && !code[index - 1]}
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col justify-center items-center">
            <p className="text-xs mb-2">
              ¿Quieres cambiar el correo electrónico?{" "}
              <button
                type="button"
                onClick={onClose}
                className="text-white font-medium border-b border-white hover:border-transparent cursor-pointer"
              >
                Click aquí
              </button>
            </p>
            
            <button
              type="submit"
              className="w-full px-4 py-2 bg-dark text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              // Deshabilitar botón hasta que los 6 dígitos estén completos o mientras carga
              disabled={loading || code.some((num) => num === "")}
            >
              {loading ? "Verificando..." : "Enviar"}
            </button>

            {/* Mostrar temporizador o enlace de reenvío */}
            {secondsLeft > 0 ? (
              <p className="text-white mt-2 text-xs font-medium">
                Reenviar código en {secondsLeft}s
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResendCode}
                className="text-white mt-2 text-xs font-medium border-b border-white hover:border-transparent cursor-pointer"
                disabled={secondsLeft >= 0 && loading}
              >
                Reenviar código
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}

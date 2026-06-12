//Importaciones
// Componentes
import Footer from "@/components/landing/Footer";
//Icons
import {
  RiMailLine,
  RiLockLine,
  RiEyeOffLine,
  RiEyeLine,
} from "react-icons/ri";
//Hooks
import { Link, useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import { useAuthApi } from "@/features/auth/api/useAuthApi";
import { useAuth } from "@/contexts/AuthContexts";
//Utils
import { saveAuthData } from "@/utils/auth-storage";
//Types
import { Iuser } from "@/types/auth";
import { Isubscription } from "@/types/subcription";
import { Icompany } from "@/types/company";

// Pagina de Login
export default function LoginPage() {
  //Variables de contexto AuthContext
  const { isAuthenticated, setAccessToken, setUser, setCompany, setSubscription } =
    useAuth();
  //Variables de Hook useAuthApi  
  const { loading, login } = useAuthApi();
  //Estados de formularios
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  //Hook para navegar entre paginas
  const navigateTo = useNavigate();

  const handleSubmit = async (
    e: React.SubmitEvent<HTMLFormElement>
  ) => {

    e.preventDefault();

    try {
      // hook useAuthApi 
      const response = await login
      (
        { email, password },
        {
          success: "Bienvenido",
          errorTitle: "No se pudo Iniciar sesion",
        },
      );
      console.log("LOGIN DATOS COMPLETOS", response?.user);
      console.log("data.accessToken", response?.accessToken);
      console.log("data-users", response);
      // enviando token, user y company al localstorage para que este disponible para el AuthContext
      if (response?.accessToken && response?.user && response?.company) {
        console.log("enviando accessToken al localS:", response.accessToken);
        console.log("enviando user al localS:", response.user);
        console.log("enviando company al localS:", response.company);
        console.log("enviando subscription al localS:", response.subscription);

        saveAuthData(
          response.user,
          response.accessToken,
          response.company,
          response.subscription,
          response.refreshToken,
        );
        setAccessToken(response.accessToken);
        setUser(response.user as Iuser);
        setCompany(response.company as Icompany);
        setSubscription(response.subscription as Isubscription);
      }

      console.log("se inicio sesion: se recibio el user:", response?.user);
      navigateTo("/dashboard", { replace: true });
    } catch (err) {
      // Aquí puedes dejar un manejo de error visual si lo prefieres
      console.error("Error de login", err);
    }
  };

  // Redirección automática si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigateTo("/dashboard/work-orders", { replace: true });
    }
  }, [isAuthenticated, navigateTo]);

  return (
    <>
      <div className="bg-brand-bg min-h-screen overflow-hidden text-brand-text-muted">
        {/** seccion Titulo principal Demo */}
        <div className="lg:h-30 md:h-25 bg-brand-dark text-white p-6 rounded-xl shadow-sm mt-5 mx-4 text-center">
          <h1 className="lg:text-2xl md:text-[17px] font-bold tracking-[5px]">
            Prueba la Demo de{" "}
            <span className="text-brand-accent">20 Dias</span>
            para gestionar Todas las ordenes de trabajo desde un solo lugar.
            Asigna tareas en segundos y lleva el control de tus técnicos en
            tiempo real.
          </h1>
        </div>
        {/** seccion Formulario Registro Demo */}
        <section className=" flex flex-col md:flex-row items-center justify-center p-6 gap-4  mx-2  ">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-brand-border">
            {/* Título del formulario de Inicio sesion Demo */}
            <h2 className="lg:text-3xl text-center uppercase font-bold tracking-[5px] mb-4 text-brand-text">
              Iniciar<span className="text-brand-accent">Demo</span>
            </h2>
            {/* Formulario de Inicio sesion Demo */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Campo de Email */}
              <div className="relative ">
                <RiMailLine
                  className=" absolute top-1/2 -translate-y-1/2 left-3
                  "
                />
                <input
                  type="text"
                  placeholder="Email"
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  className="py-2 pl-10 w-full bg-brand-bg border border-brand-border outline-none rounded-lg text-brand-text placeholder:text-brand-pending"
                />
              </div>
              {/** Campo contraseña */}
              {/*  Icono para mostrar/ocultar la contraseña */}
              <div className="relative">
                <RiLockLine
                  className=" absolute top-1/2 -translate-y-1/2 left-3 text-black
                  "
                />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Contraseña"
                  autoComplete="new-password"
                  onChange={(e) => setPassword(e.target.value)}
                  className="py-3 pl-10 pr-4 bg-brand-bg border border-brand-border w-full outline-none rounded-lg text-brand-text placeholder:text-brand-pending"
                />
                {showPassword ? (
                  <RiEyeOffLine
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 -translate-y-1/2 right-3 hover:cursor-pointer text-black"
                  />
                ) : (
                  <RiEyeLine
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 -translate-y-1/2 right-3 hover:cursor-pointer text-black"
                  />
                )}
              </div>
              {/** Boton para Iniciar Demo*/}
              <div>
                <button
                  type="submit"
                  className="bg-brand-accent text-brand-dark font-bold uppercase text-sm w-full py-3 px-4 rounded-lg hover:bg-brand-accent/80 transition-colors cursor-pointer shadow-md"
                >
                  {loading ? "cargando..." : "Iniciar Demo"}
                </button>
              </div>
            </form>
            <span className="flex items-center justify-center gap-2 mt-4">
              ¿No tienes una cuenta Demo?{" "}
              <Link
                to="/demo"
                className="font-bold hover:text-gray-100 transition-colors"
              >
                Regístrate
              </Link>
            </span>
          </div>
        </section>
        <Footer />
      </div>
    </>
  );
}

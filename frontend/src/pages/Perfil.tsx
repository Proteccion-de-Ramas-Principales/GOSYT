import FormularioUpdate from "../components/FormularioUpdate"

export default function Perfil() {
 

  return (
    <div className=" bg-gray-50 lg:p-12    lg:ml-65 md:p-5 sm:p-8 max-[640px]:flex max-[640px]:flex-col">
      {/* // Title */}
      <h1 className="text-xl text-gray-500 font-extrabold max-[640px]:text-center text-center mt-2">
        Actualizar Perfil
      </h1>
      <hr className="my-8 border-gray-800/30" />
      <FormularioUpdate/> 
    </div>
  )
}


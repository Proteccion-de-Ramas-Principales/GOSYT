import FormularioUpdate from "../components/FormularioUpdate"

export default function Perfil() {
 

  return (
    <div className=" lg:p-12 rounded-xl mb-8 lg:ml-66 md:p-5 sm:p-8 max-[640px]:flex max-[640px]:flex-col">
      {/* // Title */}
      <h1 className="text-xl text-[#708090] font-bold max-[640px]:text-center mt-2">
        Perfil
      </h1>
      <hr className="my-8 border-gray-800/30" />
      <FormularioUpdate/> 
    </div>
  )
}


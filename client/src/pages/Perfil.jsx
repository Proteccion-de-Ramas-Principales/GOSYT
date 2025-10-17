import FormularioUpdate from "../components/FormularioUpdate"

export default function Perfil() {
 

  return (
    <div className=" p-10 rounded-xl mb-8 md:ml-66 ">


            {/* // Title */}
            <h1 className="text-xl text-[#708090] font-bold">
              Perfil
            </h1>
            <hr className="my-8 border-gray-800/30" />

            <FormularioUpdate/> 

          </div>
  )
}


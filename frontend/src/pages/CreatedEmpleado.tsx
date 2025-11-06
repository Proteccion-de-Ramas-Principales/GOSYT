import { FormEmpleado } from "../components/FormEmpleado"


export  function CreatedEmpleado() {
    return (
        <>
            <div className="bg-amber-200 w-full">CreatedEmpleado</div>
            <FormEmpleado
                mode = "create"   
            />
        </>    
    )
}

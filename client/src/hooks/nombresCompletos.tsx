import type { A } from "framer-motion/dist/types.d-DsEeKk6G";

export const nombreCompleto = (u: any) => {
    const n1 = u?.firstName ?? "";
    const n2 = u?.secondName ?? "";
    const full = `${n1} ${n2}`

    return full || "Nombre no asignado"

}

export const apellidoCompleto = (u: any) =>{
    const p1 = u?.firstLastName ?? "";
    const p2 = u?.secondLastName ?? "";
    const full = `${p1} ${p2}`;
    return full || "Apellido no asignado"


}

export const telefonoCompleto = (u: any) => {
    const codigoPais = u?.codigoPais ?? "";
    const telefono = u?.telefono ?? "";
    const full = `${codigoPais} ${telefono}`;
    return full || "No hay telefono"
}

export const nombreCompleto = (u) => {
    const n1 = u?.nombreUno ?? "";
    const n2 = u?.nombreDos ?? "";
    const full = `${n1} ${n2}`

    return full || "Nombre no asignado"

}

export const apellidoCompleto = (u) =>{
    const p1 = u?.apellidoUno ?? "";
    const p2 = u?.apellidoDos ?? "";
    const full = `${p1} ${p2}`;
    return full || "Apellido no asignado"


}

export const telefonoCompleto = (u) => {
    const codigoPais = u?.codigoPais ?? "";
    const telefono = u?.telefono ?? "";
    const full = `${codigoPais} ${telefono}`;
    return full || "No hay telefono"
}
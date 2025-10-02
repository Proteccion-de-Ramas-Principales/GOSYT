
// funciones para capitalizar palabras
  // funcion para capitalizar una palabra la primera letra buscando si el backen envia minusculas 
export const capFirst = (s) =>{
    if (!s) return "";
    return s.charAt(0).toUpperCase() + s.slice(1)
}
  // funcion para capitalizar nombre y apellido
export const fullName = (firts, last) =>{
    const f = capFirst(firts);
    const l = capFirst(last);
    if(f && l) return `${f} ${l}`
    return f || l
}
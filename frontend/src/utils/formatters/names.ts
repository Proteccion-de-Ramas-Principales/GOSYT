/**
 * Utilidades para formatear nombres, apellidos y texto
 * Consolida funciones de capitalizing.ts y nombresCompletos.ts
 */

// ============================================
// FUNCIONES DE CAPITALIZACIÓN
// ============================================

/**
 * Capitaliza la primera letra de un string
 * @param s - String a capitalizar
 * @returns String con la primera letra en mayúscula
 */
export const capitalizeFirst = (s?: string): string => {
    if (!s) return "";
    return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * Capitaliza cada palabra de un string
 * @param str - String con palabras a capitalizar
 * @returns String con cada palabra capitalizada
 */
export const capitalizeWords = (str: string): string => {
    if (!str) return "";
    return str
        .split(" ")
        .map(word => capitalizeFirst(word))
        .join(" ");
};

/**
 * Formatea nombre completo (primer y segundo nombre)
 * Mantiene compatibilidad con fullName de capitalizing.ts
 * @param first - Primer nombre
 * @param last - Segundo nombre o apellido
 * @returns Nombre formateado
 */
export const fullName = (first?: string, last?: string): string => {
    const f = capitalizeFirst(first || "");
    const l = capitalizeFirst(last || "");
    if (f && l) return `${f} ${l}`;
    return f || l || "";
};

// ============================================
// FUNCIONES DE FORMATEO DE USUARIO
// ============================================

/**
 * Formatea nombre completo de usuario (firstName + secondName)
 * @param user - Objeto usuario con firstName y secondName
 * @returns Nombre completo formateado
 */
export const nombreCompleto = (user: any): string => {
    const n1 = user?.firstName ?? "";
    const n2 = user?.secondName ?? "";
    const full = `${n1} ${n2}`.trim();
    return full || "Nombre no asignado";
};

/**
 * Formatea apellidos completos (firstLastName + secondLastName)
 * @param user - Objeto usuario con firstLastName y secondLastName
 * @returns Apellidos completos formateados
 */
export const apellidoCompleto = (user: any): string => {
    const p1 = user?.firstLastName ?? "";
    const p2 = user?.secondLastName ?? "";
    const full = `${p1} ${p2}`.trim();
    return full || "Apellido no asignado";
};

/**
 * Formatea nombre y apellidos completos
 * @param user - Objeto usuario
 * @returns Nombre completo + apellidos
 */
export const nombreCompletoConApellidos = (user: any): string => {
    const nombre = nombreCompleto(user);
    const apellido = apellidoCompleto(user);

    if (nombre === "Nombre no asignado" && apellido === "Apellido no asignado") {
        return "Sin nombre";
    }

    return `${nombre} ${apellido}`.trim();
};

// ============================================
// FUNCIONES DE FORMATEO DE TELÉFONO
// ============================================

/**
 * Formatea número de teléfono con código de país
 * @param user - Objeto usuario con codigoPais y telefono
 * @returns Teléfono formateado
 */
export const telefonoCompleto = (user: any): string => {
    const codigoPais = user?.codigoPais ?? "";
    const telefono = user?.telefono ?? "";
    const full = `${codigoPais} ${telefono}`.trim();
    return full || "No hay teléfono";
};

// ============================================
// EXPORTS LEGACY (para compatibilidad)
// ============================================

/**
 * @deprecated Usa capitalizeFirst en su lugar
 */
export const capFirst = capitalizeFirst;

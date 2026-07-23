/**
 * Códigos de país para selección de teléfono
 */

export interface ICountryCode {
    label: string;
    value: string;
}

export const COUNTRY_CODES: ICountryCode[] = [
    { label: "Colombia (+57)", value: "+57" },
    { label: "España (+34)", value: "+34" },
    { label: "EE. UU. (+1)", value: "+1" },
    { label: "México (+52)", value: "+52" },
    { label: "Argentina (+54)", value: "+54" },
];

// Export default para compatibilidad con imports existentes
export default COUNTRY_CODES;

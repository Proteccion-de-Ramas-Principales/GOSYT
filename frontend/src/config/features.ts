
//  Configuración de Feature Flags — GOSYT
//  Permite habilitar o deshabilitar módulos progresivos
//  sin romper la experiencia de la demo en producción.

export interface FeatureFlags {
  // Módulos base (Estables en el MVP)
  WORK_ORDERS: boolean;
  EMPLOYEES: boolean;
  SUBSCRIPTIONS: boolean;

  // Módulos en integración progresiva (controlados por variables de entorno)
  CHAT: boolean;
  PHOTOS: boolean;
  MATERIALS: boolean;
  EXPENSES: boolean;
  ATTENDANCE: boolean;
}

export const FEATURES: FeatureFlags = {
  // Módulos estables siempre activos en la demo
  WORK_ORDERS: true,
  EMPLOYEES: true,
  SUBSCRIPTIONS: true,

  // Módulos en integración: activos si la variable es 'true', de lo contrario false por seguridad
  CHAT: import.meta.env.VITE_FEATURE_CHAT === 'true',
  PHOTOS: import.meta.env.VITE_FEATURE_PHOTOS === 'true',
  MATERIALS: import.meta.env.VITE_FEATURE_MATERIALS === 'true',
  EXPENSES: import.meta.env.VITE_FEATURE_EXPENSES === 'true',
  ATTENDANCE: import.meta.env.VITE_FEATURE_ATTENDANCE === 'true',
};

/**
 * Consulta si una funcionalidad específica está activa en el entorno actual.
 * @param feature Clave de la funcionalidad (ej. 'CHAT', 'PHOTOS')
 */
export const isFeatureEnabled = (feature: keyof FeatureFlags): boolean => {
  return Boolean(FEATURES[feature]);
};

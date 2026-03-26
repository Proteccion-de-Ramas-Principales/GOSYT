# Fase 10: Aplicación Móvil Nativa (React Native)

## Estrategia de Migración: De React Web a Móvil
Ya tienes una Base sólida en React, el cambio a móvil no implicará re-escribir lógica, solo reescribir Interfaces Gráficas.

### Tecnologías Recomendadas (App)
1. **Expo (SDK + Router):** No inicies un proyecto React Native puro (`npx react-native`). Utiliza **Expo** (`npx create-expo-app`). Expo Router usa la arquitectura de navegación basada en archivos igual a Next.js y ofrece plugins nativos sin sufrir con Android Studio/Xcode.
2. **NativeWind (Tailwind):** Sí, puedes usar Tailwind en Expo. Con `NativeWind`, las mismas clases CSS de tu web (ej. `bg-brand-primary flex flex-col items-center`) compilan a estilos Nativos instantáneamente.
3. **Zustand / HTTP Requests:** Reutilizarás todo tu modulo `@/utils/http/request.ts` de la Feature-Driven architecture y el Contexto `AuthContext`, sólo se ajustan los `localStorage` a `SecureStore` (Expo) o `AsyncStorage`.

### Retos Fundamentales y Diferencias
* **UI Elements:** No hay `<div className="...">`. En móvil, utilizas `<View className="...">` y no hay textos flotantes, todo debe estar rodeado de un `<Text>`.
* **Seguridad:** En vez del Token guardado en el LocalStorage de Google Chrome, se utiliza `expo-secure-store` que encripta bajo la llavería nativa del iPhone/Android.
* **Notificaciones:** Para usar Push Notifications usarás los "Device Tokens" de `expo-notifications`, comunicándolos al mismo backend de NodeJS que ya estamos preparando para Twilio y Notificaciones Internas en Fase 6B.

## TODOs Iniciales
- [ ] Instalar la App Expo Go en tu celular físico.
- [ ] Inicializar el repo hermano: `npx create-expo-app gosyt-mobile --template blank-typescript`.
- [ ] Compartir tipados y validadores compartiendo un `monorepo` o copiando carpetas transitoriamente.

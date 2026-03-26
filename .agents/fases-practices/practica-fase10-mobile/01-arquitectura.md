# Arquitectura y Diseño Móvil con Expo (React Native)

La meta es reciclar tu experiencia en React (DOM) y aplicarla en React Native (Móvil). Para esto, ya hemos elegido **Expo Router** y **NativeWind** (Tailwind en RN).

## 1. El Switch mental: Etiquetas React vs React Native

En React Web:
```jsx
<div className="flex bg-brand-accent p-4 rounded-xl">
    <h1 className="text-white font-bold text-xl">Hola Técnico</h1>
    <button className="bg-brand-primary" onClick={handleClick}>Enviar</button>
</div>
```

En Expo (React Native con NativeWind):
```jsx
import { View, Text, TouchableOpacity } from 'react-native';

<View className="flex-row bg-brand-accent p-4 rounded-xl">
    <Text className="text-white font-bold text-xl">Hola Técnico</Text>
    <TouchableOpacity className="bg-brand-primary" onPress={handleClick}>
       <Text className="text-white">Enviar</Text>
    </TouchableOpacity>
</View>
```
* **div** -> `View`
* **h1/span/p** -> `Text`
* **button** -> `TouchableOpacity` (o Pressable)
* Los Layouts por defecto son `flex-col`, en web es `flex-row`. Alerta a esto.

## 2. Pila de Navegación (Expo Router)
En web usamos `react-router-dom`. En móvil, Expo funciona basado en archivos como Next.js.
Estructura de la app móvil:
```text
app/
  (auth)/
     login.tsx
  (tabs)/
     _layout.tsx     <-- Configura la barra baja (Tab Bar)
     index.tsx       <-- Pantalla de Órdenes Actuales
     perfil.tsx      <-- Pantalla Perfil
     chat.tsx        <-- Pantalla Chat Activo
```

## 3. Arquitectura del SecureStore (Auth)
No puedes guardar el JWT token en localStorage porque en Android/iOS cualquier app podría leerlo si no se cifra. Debemos usar `expo-secure-store`.

```typescript
// utils/secureStorage.ts
import * as SecureStore from 'expo-secure-store';

export async function saveAuthData(token: string, user: string) {
    // Guarda información encriptada en la KeyChain de Apple y la Bóveda Android
    await SecureStore.setItemAsync('authToken', token);
    await SecureStore.setItemAsync('authUser', user);
}

export async function getAuthData() {
    const token = await SecureStore.getItemAsync('authToken');
    const user = await SecureStore.getItemAsync('authUser');
    return { token, user: user ? JSON.parse(user) : null };
}
```

## 4. Reutilizando la Lógica (Zustand & FSD)
La arquitectura Feature-Sliced Design que aplicamos a GOSYT Web, funcionará mágicamente en Móvil. Podrías virtualmente copiar/pegar tus carpetas `features/orders/hooks/` a tu Mobile Repo y funcionarán si reemplazas los componentes `div` por `View`.

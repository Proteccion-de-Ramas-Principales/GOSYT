# 03 — Frontend: UI de Ranking (Leaderboard) y Efectos Visuales (Fase 8)

## 🧠 El Concepto: ¿Cómo se ve la motivación?
El Frontend constará de dos partes:
1. Una página de `/leaderboard` donde los técnicos y jefes ven el Top 10 de GOSYT.
2. Unos `toasts` o modales sorpresivos de confeti ✨ que saltan en la pantalla cuando el Websocket detecta que ganaste un "Nivel".

```bash
# ¡Instala esto para el efecto sorpresa!
npm install react-confetti
```

---

## 🛠️ Esqueleto para la Práctica

### 1. Sistema de Efectos (Escuchando Websockets)
Crea o modifica un layout principal (Ej. `DashboardLayout.tsx`) para colocar la trampa de confeti.

```tsx
import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';
import { socket } from '../../services/socket';

export const GlobalGamificationListener = () => {
    const [showConfetti, setShowConfetti] = useState(false);
    const [badgeName, setBadgeName] = useState('');

    useEffect(() => {
        // Escucha si TÚ ganaste una placa
        socket.on('gamification:new_badge', (data) => {
            // OJO: Tendrías que validar si el data.userId es igual a tu userId actual
            setBadgeName(data.badgeName);
            setShowConfetti(true);
            
            // Apagar confeti a los 8 segundos
            setTimeout(() => setShowConfetti(false), 8000);
        });

        // Escuchar si te enviaron puntos pequeñitos
        socket.on('gamification:points_earned', (points) => {
            // TODO: toast.success(`¡Sumaste +${points} pts!`)
        });

        return () => {
            socket.off('gamification:new_badge');
            socket.off('gamification:points_earned');
        };
    }, []);

    return (
        <>
            {showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} />}
            {showConfetti && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white p-8 rounded-xl shadow-2xl text-center animate-bounce">
                        <h2 className="text-4xl">🏆</h2>
                        <h1 className="text-2xl font-bold mt-4 text-purple-600">¡NUEVA PLACA DESBLOQUEADA!</h1>
                        <p className="text-lg mt-2 font-mono bg-yellow-100 p-2 rounded">{badgeName}</p>
                    </div>
                </div>
            )}
        </>
    );
};
```

### 2. Página Leaderboard (`frontend/src/pages/dashboard/LeaderboardPage.tsx`)

```tsx
// TODO 1: Crear un useLeaderboard.ts (que haga fetch a '/gamification/leaderboard')
// import { useLeaderboard } from '../../hooks/useLeaderboard';

export const LeaderboardPage = () => {
    // const { topUsers } = useLeaderboard();

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-center mb-8">Salón de la Fama 🏆</h1>
            
            <div className="bg-white rounded shadow p-4">
                {/* TODO 2: Mapear el array de topUsers.
                    Si el index === 0, píntalo de Oro (bg-yellow-100).
                    Si el index === 1, de Plata (bg-gray-200).
                    Si el index === 2, de Bronce (bg-orange-100).
                */}
                <div className="flex justify-between p-3 border-b border-gray-100 bg-yellow-50 font-bold">
                    <span className="text-2xl">🥇</span>
                    <span className="flex-1 ml-4 text-xl">Roberto Gómez (Técnico Master)</span>
                    <span className="text-yellow-600">540 pts</span>
                </div>
                
                {/* Resto de usuarios */}
            </div>
        </div>
    );
};
```

---

## 📝 Examen Rápido (Piensa antes de codificar)
1. ¿Puedes usar LocalStorage para guardar tus puntos visuales temporalmente o eso permite fraude? ¿Qué pasa si el técnico manipula el State de React para ponerse 9999 puntos?
2. Si corremos un `npm install react-confetti` en la Fase 8, ¿Qué comando de docker debes ejecutar obligatoriamente para que el contenedor de Vite levante la nueva librería? (Piénsalo, lo vimos en los ROADMAPS previos).

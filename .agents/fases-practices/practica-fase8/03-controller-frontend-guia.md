# 03 — Frontend: Ranking y Gamificación en Tiempo Real (Fase 8)

## 1. Hook `useGamification.ts` (en `src/features/dashboard/hooks/`)

```typescript
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContexts";
import { peticionAuth } from "@/services/http/request";
import { useSocket } from "@/contexts/SocketContext"; // tu contexto de socket existente

interface Tecnico {
  id: number;
  firstName: string;
  firstLastName: string;
  avatar?: string;
  totalPoints: number;
}

interface PointsEvent {
  points: number;
  total: number;
  reason: string;
}

export function useGamification() {
  const { company } = useAuth();
  const { socket } = useSocket();
  const [leaderboard, setLeaderboard] = useState<Tecnico[]>([]);
  const [lastPoints, setLastPoints] = useState<PointsEvent | null>(null);
  const [lastBadge, setLastBadge] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    if (!company?.id) return;
    try {
      const res = await peticionAuth("gamification/leaderboard", null, { method: "GET" });
      setLeaderboard(res?.data ?? []);
    } catch (e) {
      console.error(e);
    }
  }, [company?.id]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Escuchar eventos de gamificación en tiempo real
  useEffect(() => {
    if (!socket) return;

    // Puntos ganados (privado al técnico)
    socket.on("gamification:points", (data: PointsEvent) => {
      setLastPoints(data);
      // Recargar ranking tras cambio de puntos
      fetchLeaderboard();
    });

    // Insignia ganada (anuncio público en la empresa)
    socket.on("gamification:badge_earned", ({ badge }: { badge: string }) => {
      setLastBadge(badge);
    });

    return () => {
      socket.off("gamification:points");
      socket.off("gamification:badge_earned");
    };
  }, [socket, fetchLeaderboard]);

  return { leaderboard, lastPoints, lastBadge, refreshLeaderboard: fetchLeaderboard };
}
```

## 2. Componente `RankingTable.tsx` (en `src/features/dashboard/components/`)

```tsx
import { Trophy, Medal } from "lucide-react";
import { useGamification } from "../hooks/useGamification";
import ImageWithFallback from "@/components/common/ImageWithFallback";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function RankingTable() {
  const { leaderboard, lastBadge } = useGamification();

  return (
    <div className="bg-brand-card rounded-2xl border border-white/10 p-4">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="text-yellow-400" size={20} />
        <h3 className="text-brand-text-muted font-bold">Ranking de Técnicos</h3>
      </div>

      {/* Anuncio de nueva insignia */}
      {lastBadge && (
        <div className="mb-4 px-4 py-3 bg-yellow-400/10 border border-yellow-400/30 rounded-xl text-yellow-400 text-sm font-medium animate-pulse">
          🎖️ ¡Nueva insignia desbloqueada! {lastBadge}
        </div>
      )}

      <ol className="space-y-3">
        {leaderboard.map((tecnico, i) => (
          <li key={tecnico.id} className="flex items-center gap-3 p-3 bg-brand-accent rounded-xl">
            {/* Posición */}
            <span className="text-xl w-8 text-center">
              {MEDALS[i] ?? <span className="text-brand-text-muted font-bold text-sm">{i + 1}</span>}
            </span>

            {/* Avatar */}
            <ImageWithFallback
              src={tecnico.avatar}
              alt={tecnico.firstName}
              fallbackSrc="/avatarsinperfil.jpg"
              className="w-9 h-9 rounded-full object-cover"
            />

            {/* Nombre */}
            <span className="flex-1 text-brand-text-muted font-medium text-sm">
              {tecnico.firstName} {tecnico.firstLastName}
            </span>

            {/* Puntos */}
            <span className="text-brand-light font-bold text-sm">
              {tecnico.totalPoints} pts
            </span>
          </li>
        ))}

        {leaderboard.length === 0 && (
          <p className="text-center text-brand-text-muted text-sm py-8">
            Aún no hay datos de ranking. Completa órdenes para aparecer aquí 🚀
          </p>
        )}
      </ol>
    </div>
  );
}
```

## 3. Notificación Toast de Puntos Ganados
Para mostrar un Toast animado cuando el técnico gana puntos, en tu `SocketContext` (o donde manejas eventos globales):

```tsx
// Dentro del SocketContext o en un componente raíz del Dashboard
socket.on("gamification:points", ({ points, reason }: { points: number; reason: string }) => {
    const emoji = points > 0 ? "⭐" : "⚠️";
    const color = points > 0 ? "#4FC3F7" : "#f87171";
    // Usando tu showSuccessToast / showErrorAlert existente
    if (points > 0) {
        showSuccessToast(`${emoji} +${points} puntos — ${reason}`);
    }
});
```

## 4. Integrar en el Dashboard (HomeDashboard.tsx)
```tsx
import RankingTable from "@/features/dashboard/components/RankingTable";

// Dentro del layout del dashboard del Jefe/Owner
<section className="lg:col-span-1">
    <RankingTable />
</section>
```

## Mejores Prácticas
1. **No recargar el ranking en cada socket**: El evento `gamification:points` ya incluye el nuevo total. Puedes actualizar el ranking localmente (ordenar el array en memoria) antes de hacer el fetch al servidor para una UX instantánea.
2. **Proteger por rol**: El ranking es visible para todos, pero las insignias privadas solo las ve el técnico dueño (evento `user_X` en vez de `company_X`).

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocketCtx } from "@/contexts/SocketContext";
import { evidenceKeys } from "@/lib/queryKeys";

export function useSocketEvidences(orderId: number) {
  const { socket } = useSocketCtx();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !orderId) return;

    socket.emit("join:order", orderId);

    const handleEvidenceChange = (payload: { orderId?: number }) => {
      if (payload?.orderId && Number(payload.orderId) !== Number(orderId)) return;
      queryClient.invalidateQueries({ queryKey: evidenceKeys.orderBase(orderId) });
    };

    socket.on("evidence:created", handleEvidenceChange);
    socket.on("evidence:deleted", handleEvidenceChange);

    return () => {
      socket.emit("leave:order", orderId);
      socket.off("evidence:created", handleEvidenceChange);
      socket.off("evidence:deleted", handleEvidenceChange);
    };
  }, [socket, orderId, queryClient]);
}

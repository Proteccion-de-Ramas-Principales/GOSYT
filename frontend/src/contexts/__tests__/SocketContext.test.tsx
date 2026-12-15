import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SocketProvider, useSocketCtx } from "../SocketContext";

const mockOn = vi.fn();
const mockDisconnect = vi.fn();
const mockConnect = vi.fn();
const mockSocketInstance = {
  id: "mock-sock-1",
  connected: true,
  auth: {},
  on: mockOn,
  disconnect: mockDisconnect,
  connect: mockConnect,
};

const mockIo = vi.fn((..._args: unknown[]) => mockSocketInstance);

vi.mock("socket.io-client", () => ({
  io: (...args: unknown[]) => mockIo(...args),
}));

function TestConsumer() {
  const { socket } = useSocketCtx();
  return <div>{socket ? "connected" : "idle"}</div>;
}

describe("SocketProvider — Autenticación JWT en WebSocket", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("no conecta el socket si falta el accessToken", () => {
    render(
      <SocketProvider companyId={1} accessToken={null}>
        <TestConsumer />
      </SocketProvider>
    );

    expect(mockIo).not.toHaveBeenCalled();
    expect(screen.getByText("idle")).toBeInTheDocument();
  });

  it("conecta enviando auth.token cuando hay companyId y accessToken", () => {
    render(
      <SocketProvider companyId={3} accessToken="jwt-token-xyz">
        <TestConsumer />
      </SocketProvider>
    );

    expect(mockIo).toHaveBeenCalledTimes(1);
    expect(mockIo).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        withCredentials: true,
        auth: { token: "jwt-token-xyz" },
      })
    );
  });
});

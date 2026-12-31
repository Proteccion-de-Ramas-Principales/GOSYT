import { describe, it, expect } from "vitest";
import { resolveApiUrl } from "../api";

describe("resolveApiUrl", () => {
    it("en producción ignora VITE_API_URL_DEV y usa VITE_API_URL normalizada", () => {
        const url = resolveApiUrl({
            isDev: false,
            apiUrl: "https://gosyt-backend.up.railway.app/",
            apiUrlDev: "http://localhost:4000",
        });

        expect(url).toBe("https://gosyt-backend.up.railway.app");
    });

    it("en desarrollo prioriza VITE_API_URL_DEV sobre VITE_API_URL", () => {
        const url = resolveApiUrl({
            isDev: true,
            apiUrl: "https://gosyt-backend.up.railway.app",
            apiUrlDev: "http://localhost:4000/",
        });

        expect(url).toBe("http://localhost:4000");
    });

    it("usa fallbackOrigin si no hay URLs configuradas (WebSockets)", () => {
        const url = resolveApiUrl({
            isDev: false,
            apiUrl: "",
            fallbackOrigin: "https://gosyt.vercel.app",
        });

        expect(url).toBe("https://gosyt.vercel.app");
    });
});

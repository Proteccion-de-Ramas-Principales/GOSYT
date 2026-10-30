// Generador de sonidos nativos para el Chat (Web Audio API)
// Sin dependencias externas ni archivos .mp3 que puedan fallar en cargar.


class SoundService {
    private audioCtx: AudioContext | null = null;
    private isMuted: boolean = false;

    private getContext(): AudioContext | null {

        if (typeof window === "undefined") return null;

        const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

        if (!AudioContextClass) return null;

        if (!this.audioCtx) {
            this.audioCtx = new AudioContextClass();
        }
        if (this.audioCtx.state === "suspended") {
            this.audioCtx.resume();
        }
        return this.audioCtx;
    }

    // 1. Sonido "Pop" sutil cuando estás DENTRO del chat y entra un mensaje
    playMessagePop() {
        if (this.isMuted) return;

        try {
            const ctx = this.getContext();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(600, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);

            gain.gain.setValueAtTime(0.12, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

            osc.connect(gain);
            gain.connect(ctx.destination);


            osc.start();
            osc.stop(ctx.currentTime + 0.08);

        } catch (error) {
            // Ignora políticas de audio antes de la primera interacción
        }

    }

    // 2. Sonido "Chime / Campana" elegante cuando estás FUERA del chat
    playNotificationChime() {
        if (this.isMuted) return;
        try {
            const ctx = this.getContext();
            if (!ctx) return;

            const playTone = (freq: number, startOffset: number, duration: number) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = "sine";
                osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

                gain.gain.setValueAtTime(0.14, ctx.currentTime + startOffset);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(ctx.currentTime + startOffset);
                osc.stop(ctx.currentTime + startOffset + duration);
            };

            // Tono armónico en dos tiempos (Mi 659Hz -> Sol# 830Hz)
            playTone(659.25, 0, 0.12);
            playTone(830.61, 0.1, 0.18);
        } catch (error) {
            // Ignora políticas de audio
        }
    }


    toggleMute(): boolean {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    getMuted(): boolean {
        return this.isMuted;
    }

}

export const chatSound = new SoundService();
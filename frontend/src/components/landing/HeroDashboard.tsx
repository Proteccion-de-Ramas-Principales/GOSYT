import { 
  motion, 
  useMotionValue, 
  useTransform, 
  animate 
} from "framer-motion";
import { useEffect } from "react";
import {  
  MapPin, 
  Sparkles, 
  AlertTriangle 
} from "lucide-react";

interface HeroDashboardProps {
  to: number;
  suffix?: string;
}

const kpis = [
  { icon: "📋", title: "Ordenes Activas", valueTo: 128, suffix: "", text: "+16% vs ayer" },
  { icon: "👥", title: "Tecnicos Activos", valueTo: 47, suffix: "", text: "En Campo" },
  { icon: "⏱️", title: "Cumplimiento SLA", valueTo: 96, suffix: "%", text: "Excelente" },


]

function Counter({ to, suffix = "" }: HeroDashboardProps) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString() + suffix);

  useEffect(() => {
    const c = animate(mv, to, { duration: 1.8, ease: "easeOut" });
    return () => c.stop();
  }, [to, mv]);

  return <motion.span className="text-[18px] font-s text-muted-foreground">{rounded}</motion.span>;
}

export function HeroDashboard() {
  return (
    <div className="relative h-[560px] w-full">
      {/* Glow */}
      <div className="absolute inset-0 -z-10 bg-gradient-hero blur-2xl" />

      {/* Main dashboard card */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="glass absolute inset-0 rounded-3xl p-5 overflow-hidden"
        style={{ transformPerspective: 1200 }}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="size-2.5 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-medium text-muted-foreground">Centro de operaciones · En vivo</span>
          </div>
          <div className="flex gap-1.5">
            <div className="size-2 rounded-full bg-muted-foreground/30" />
            <div className="size-2 rounded-full bg-muted-foreground/30" />
            <div className="size-2 rounded-full bg-muted-foreground/30" />
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {kpis.map((k, i) => (
            <motion.div
              key={k.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="rounded-xl bg-card/70 border border-border/60 p-3"
            >
              
              <div className="text-xl flex items-center gap-0.5 font-display font-semibold mt-1.5">
                <p className="text-[12px] text-muted-foreground mt-0.5">{k.title}</p>
                <span className="size-8 rounded-lg bg-brand/15 grid place-items-center" >{k.icon}</span>
              </div>
              <Counter  to={k.valueTo} suffix={k.suffix} />
              <div className="text-[10px] text-muted-foreground mt-0.5">{k.text}</div>
            </motion.div>
          ))}
        </div>

        {/* Map area */}
        <div className="mt-4 relative rounded-xl bg-gradient-dark h-48 overflow-hidden">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,183,198,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(0,183,198,0.25) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              animation: "grid-move 8s linear infinite",
            }}
          />
          <div className="absolute inset-0 p-3">
            <div className="flex items-center justify-between text-[10px] text-white/70">
              <span className="flex items-center gap-1"><MapPin className="size-3" /> Mapa en tiempo real</span>
              <span>12 zonas</span>
            </div>
            {/* Pulse dots */}
            {[
              { x: "20%", y: "40%" },
              { x: "55%", y: "30%" },
              { x: "75%", y: "65%" },
              { x: "35%", y: "70%" },
              { x: "85%", y: "25%" },
            ].map((p, i) => (
              <div key={i} className="absolute" style={{ left: p.x, top: p.y }}>
                <div className="relative">
                  <div className="absolute inset-0 size-3 rounded-full bg-brand animate-pulse-ring" />
                  <div className="relative size-3 rounded-full bg-brand shadow-elegant" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-card/70 border border-border/60 p-3">
            <div className="text-[10px] text-muted-foreground mb-2">SLA cumplimiento</div>
            <div className="flex items-end gap-1 h-12">
              {[40, 65, 50, 78, 60, 88, 95, 72, 80, 92].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: 0.6 + i * 0.04, duration: 0.5 }}
                  className="flex-1 rounded-sm bg-gradient-brand"
                />
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-card/70 border border-border/60 p-3">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-2">
              <Sparkles className="size-3 text-brand" /> IA · Recomendaciones
            </div>
            <div className="space-y-1.5">
              {["Reasignar OT #4821", "Stock bajo zona 3", "Mantto preventivo"].map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + i * 0.15 }}
                  className="flex items-center gap-1.5 text-[10px]"
                >
                  <div className="size-1.5 rounded-full bg-brand" />
                  <span className="text-foreground/80">{t}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating alert card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="glass hidden xl:block absolute right-full mr-6 top-24 rounded-2xl p-3 w-48 animate-float z-10"
      >
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-brand/15 grid place-items-center">
            <AlertTriangle className="size-4 text-brand" />
          </div>
          <div>
            <div className="text-xs font-semibold">Alerta IA</div>
            <div className="text-[10px] text-muted-foreground">Posible retraso OT #2231</div>
          </div>
        </div>
      </motion.div>

      {/* Floating tech card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="glass hidden xl:block absolute left-full ml-6 bottom-16 rounded-2xl p-3 w-52 animate-float z-10"
        style={{ animationDelay: "1.5s" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-full bg-gradient-brand grid place-items-center text-primary-foreground text-xs font-bold">JM</div>
            <div>
              <div className="text-xs font-semibold">Juan Morales</div>
              <div className="text-[10px] text-success flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" /> En ruta
              </div>
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground">8 min</div>
        </div>
      </motion.div>
    </div>
  );
}
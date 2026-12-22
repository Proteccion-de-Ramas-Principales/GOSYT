import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import { MapStreetsBackground } from "./MapStreetsBackground";

const NETWORKS = [
  { x1: 250, y1: 120, x2: 100, y2: 50 },
  { x1: 250, y1: 120, x2: 220, y2: 20 },
  { x1: 250, y1: 120, x2: 350, y2: 40 },
  { x1: 250, y1: 120, x2: 420, y2: 90 },
  { x1: 250, y1: 120, x2: 380, y2: 180 },
  { x1: 250, y1: 120, x2: 240, y2: 210 },
  { x1: 250, y1: 120, x2: 130, y2: 160 },
];

const TECHNICIANS = [
  {
    top: 55,
    left: 100,
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    alt: "Técnico JM",
  },
  {
    top: 20,
    left: 238,
    avatar: "https://randomuser.me/api/portraits/men/46.jpg",
    alt: "Técnico AM",
  },
  {
    top: 55,
    left: 340,
    avatar: "https://randomuser.me/api/portraits/men/22.jpg",
    alt: "Técnico LC",
  },
  {
    top: 95,
    left: 428,
    avatar: "https://randomuser.me/api/portraits/women/12.jpg",
    alt: "Técnico SR",
  },
  {
    top: 190,
    left: 428,
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
    alt: "Técnico FP",
  },
  {
    top: 215,
    left: 238,
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    alt: "Técnico MV",
  },
  {
    top: 135,
    left: 160,
    avatar: "https://randomuser.me/api/portraits/men/81.jpg",
    alt: "Técnico AR",
  },
];

const PRODUCTIVITY_DAYS = [
  { day: "L", height: "35%" },
  { day: "M", height: "50%" },
  { day: "M", height: "45%" },
  { day: "J", height: "75%" },
  { day: "V", height: "60%" },
  { day: "S", height: "90%" },
  { day: "D", height: "100%" },
];

interface HeroDashboardProps {
  to: number;
  suffix?: string;
}

const kpis = [
  {
    icon: "📋",
    title: "Ordenes Activas",
    valueTo: 128,
    suffix: "",
    text: "+16% vs ayer",
  },
  {
    icon: "👥",
    title: "Tecnicos Activos",
    valueTo: 47,
    suffix: "",
    text: "En Campo",
  },
  {
    icon: "⏱️",
    title: "Cumplimiento SLA",
    valueTo: 96,
    suffix: "%",
    text: "Excelente",
  },
];

function Counter({ to, suffix = "" }: HeroDashboardProps) {
  const mv = useMotionValue(0);
  const rounded = useTransform(
    mv,
    (v) => Math.round(v).toLocaleString() + suffix,
  );

  useEffect(() => {
    const c = animate(mv, to, { duration: 1.8, ease: "easeOut" });
    return () => c.stop();
  }, [to, mv]);

  return (
    <motion.span className="text-[18px] font-s text-white">
      {rounded}
    </motion.span>
  );
}

export function HeroDashboard() {
  return (
    <div className="relative h-140 w-full overflow-hidden">
      {/* Glow */}
      <div className="absolute inset-0 -z-50 bg-gradient-hero blur-2xl" />
 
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
            <span className="text-xs font-medium text-muted-foreground">
              Centro de operaciones · En vivo
            </span>
          </div>
          <div className="flex gap-1.5">
            <div className="size-2 rounded-full bg-muted-foreground/30" />
            <div className="size-2 rounded-full bg-muted-foreground/30" />
            <div className="size-2 rounded-full bg-muted-foreground/30" />
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 min-w-0">
          {kpis.map((k, i) => (
            <motion.div
              key={k.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="rounded-xl bg-dark border border-border/80 p-3"
            >
              <div className="text-xl flex items-center gap-0.5 font-display font-semibold mt-1.5">
                <p className="card-title">
                  {k.title}
                </p>
                <span className="size-8 rounded-lg bg-brand/15 grid place-items-center">
                  {k.icon}
                </span>
              </div>
              <Counter to={k.valueTo} suffix={k.suffix} />
              <div className="card-stat text-green">
                {k.text}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Map area */}
        <div className="mockup-map-area">
          <MapStreetsBackground />

          <svg
            className="map-networks-svg"
            viewBox="0 0 500 240"
            xmlns="http://www.w3.org/2000/svg"
          >
            {NETWORKS.map((line, idx) => (
              <line
                key={`net-${idx}`}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="#00c8c8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.6"
              />
            ))}
          </svg>

          <div className="radar-center" style={{ top: "120px", left: "250px" }}>
            <div className="radar-ring core"></div>
            <div className="radar-ring wave-1"></div>
            <div className="radar-ring wave-2"></div>
          </div>

          {TECHNICIANS.map((tech, idx) => (
            <div
              key={`tech-${idx}`}
              className="map-tech-pin"
              style={{ top: `${tech.top}px`, left: `${tech.left}px` }}
            >
              <img src={tech.avatar} alt={tech.alt} className="tech-avatar" />
              <span className="pin-marker">📍</span>
            </div>
          ))}

          <div className="card-completed-orders">
            <div className="completed-info">
              <span className="card-title">Órdenes completadas ➔</span>
              <span className="card-value">156</span>
              <span className="card-stat text-green">
                +18% vs semana anterior
              </span>
            </div>
            <div className="wave-chart-container">
              <svg viewBox="0 0 140 40" className="wave-svg">
                <path
                  d="M0 35 Q 20 15, 40 30 T 80 10 T 120 25 T 140 5"
                  fill="none"
                  stroke="#00c8c8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0 35 Q 20 15, 40 30 T 80 10 T 120 25 T 140 5 L 140 40 L 0 40 Z"
                  fill="url(#wave-gradient)"
                  opacity="0.15"
                />
                <defs>
                  <linearGradient
                    id="wave-gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#00c8c8" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <div className="card-productivity">
            <div className="prod-header">
              <div>
                <span className="card-title">Productividad</span>
                <p className="card-subtitle">Esta semana</p>
              </div>
              <span className="prod-dots">⋮</span>
            </div>
            <div className="prod-main-value">
              <span className="card-value">87%</span>
              <span className="card-stat text-green">
                +11% vs semana anterior
              </span>
            </div>
            <div className="bar-chart-container">
              {PRODUCTIVITY_DAYS.map((dayObj, idx) => (
                <div key={`day-${idx}`} className="bar-wrapper">
                  <div className="bar" style={{ height: dayObj.height }}></div>
                  <span className="bar-day">{dayObj.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        {/* <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-card/70 border border-border/60 p-3">
            <div className="text-[10px] text-muted-foreground mb-2">
              SLA cumplimiento
            </div>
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
              {[
                "Reasignar OT #4821",
                "Stock bajo zona 3",
                "Mantto preventivo",
              ].map((t, i) => (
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
        </div> */}
      </motion.div>

      {/* Floating alert card */}
      {/* <motion.div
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
            <div className="text-[10px] text-muted-foreground">
              Posible retraso OT #2231
            </div>
          </div>
        </div>
      </motion.div> */}

      {/* Floating tech card */}
      {/* <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="glass hidden xl:block absolute left-full ml-6 bottom-16 rounded-2xl p-3 w-52 animate-float z-10"
        style={{ animationDelay: "1.5s" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-full bg-gradient-brand grid place-items-center text-primary-foreground text-xs font-bold">
              JM
            </div>
            <div>
              <div className="text-xs font-semibold">Juan Morales</div>
              <div className="text-[10px] text-success flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" /> En ruta
              </div>
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground">8 min</div>
        </div>
      </motion.div> */}
    </div>
  );
}

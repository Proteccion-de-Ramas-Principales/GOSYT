import { motion } from "framer-motion";
import { MapPin, Activity, Users, Gauge, Timer, TrendingUp } from "lucide-react";
import { SectionHeader } from "./SectionHeader";


const stats = [
    { icon: Activity, label: "Ordenes hoy", value: "1,284", change: "+12.4%"},
    { icon: Users, label: "Técnicos activos", value: "47", change: "+3" },
    { icon: Timer, label: "SLA cumplido", value: "97.2%", change: "+1.8%" },
    { icon: TrendingUp, label: "Productividad", value: "94%", change: "+6.1%" },
];

export function Dashboard() {
    return (
        <section id="dashboard" className="py-24 px-24">
            <div className="mx-auto max-w-7xl">
              <SectionHeader
                eyebrow="Dashboard"
                title={<>El <span className="text-gradient-brand ">centro de control</span> de tu operacion.</>}
                description="Una sola pantalla. Toda tu operacion. En tiempo real."
              />

              <motion.div
                initial={{ opacity:0, y: 40}} 
                whileInView={{opacity: 1, y:0}}
                //viewport={{ once: true, margin: "_100px"}}
                transition={{duration: 0.8, ease: [0.22, 1, 0.36, 1]}}
                className="mt-14  rounded-3xl  border border-border bg-card shadow-elegant overflow-hidden p-2"
                
              >
                 {/* Toolbar */}
                 <div className="flex items-center justify-between border-b border-border px-5 py-3 bg-muted/40">
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded-full bg-[#ff5f57]"/>
                        <div className="size-3 rounded-full bg-[#febc2e]"/>
                        <div className="size-3 rounded-full bg-[#28c840]"/>
                    </div>
                    <div className="ml-3 text-xs text-muted-foreground font-mono">gosyt.app/dashboard</div>
                 </div>
                 <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-success animate-pulse" /> En vivo
                 </div>

                 {/*Body*/}
                 <div className="grid lg:grid-cols-[220px_1fr] min-h-130">
                    {/* Sidebar */}
                    <aside className="hidden lg:block border-r border-border p-4 bg-muted/20">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">Operacion</div>
                        {["Resumen", "Ordenes", "Tecnicos", "Mapa", "Clientes", "Reportes", "IA"].map((l, i) => (
                            <div
                              key={l}
                              className={`flex items-center gap-2 rounded-lg text-sm cursor-pointer transition-colors ${
                                i === 0 ? "bg-gradient-brand text-primary-foreground" : "text-muted-foreground hover:bg-card"
                              } `}
                            >
                              <div className="size-1.5 rounded-full bg-current opacity-60"/>
                              {l}
                            </div> 

                        ))}
                    </aside>

                    <div className="p-5 space-y-4">
                        <div className=" grid grid-cols-2  lg:grid-cols-4 gap-3">
                            {stats.map((s, i) => (
                                <motion.div
                                  key={s.label}
                                  initial={{ opacity: 0, y: 10 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={{ once: true }}
                                  transition={{ delay: i * 0.08 }}
                                  className="rounded-xl border border-border bg-background p-4"
                                >
                                    <s.icon className="size-4 text-brand"/>
                                    <div className="mt-2 text-2xl font-display font-semibold">{s.value}</div>
                                    <div className=" flex items-center justify-between mt-1">
                                        <span className="text-xs text-muted-foreground">{s.label}</span>
                                        <span className="text-xs text-success font-medium">{s.change}</span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-3">
                        <div className="lg:col-span-2 rounded-xl border border-border bg-gradient-dark h-72 relative overflow-hidden"
                        >
                            <div
                              className="absolute inset-0 opacity-30"
                              style={{
                                backgroundImage:
                                  "linear-gradient(rgba(0,183,198,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,183,198,0.3) 1px, transparent 1px)",
                                backgroundSize: "32px 32px", 
                              }}
                            />
                            <div className="absolute inset-0 p-4 text-white/80 text-xs">
                                <div className="flex items-center gap-2"><MapPin className="size-3.5 text-brand" /> Mapa en vivo · Bogota</div>
                            </div>
                            {[
                              { x: "15%", y: "30%" },
                              { x: "40%", y: "55%" },
                              { x: "65%", y: "25%" },
                              { x: "80%", y: "70%" },
                              { x: "30%", y: "75%" },
                              { x: "55%", y: "40%" },
                            ].map((p, i) => (
                              <div key={i} className="absolute" style={{ left: p.x, top: p.y }}>
                                <div className="relative">
                                  <div className="absolute inset-0 size-3 rounded-full bg-brand animate-pulse-ring" />
                                  <div className="relative size-3 rounded-full bg-brand" />
                                </div>
                              </div>
                            ))}
                        </div>
                        <div className="rounded-xl border border-border bg-background p-4">
                            <div className="flex items-center gap-2 text-sm font-semibold"><Gauge className="size-4 text-brand"/> Estados</div>
                            <div className="mt-4 space-y-3">
                                {[
                                    { label: "En curso", value: 64, color: "bg-brand" },
                                    { label: "Asignadas", value: 22, color: "bg-brand-2" },
                                    { label: "Completadas", value: 88, color: "bg-success" },
                                    { label: "En riesgo", value: 14, color: "bg-destructive" },
                                ].map((s, i) => (
                                    <div key={s.label}>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-muted-foreground">{s.label}</span>
                                            <span className="font-medium">{s.value}</span>
                                        </div>
                                        <div className="mt-1  h-1.5 rounded-full bg-muted overflow-hidden">
                                            <motion.div
                                               initial={{ width: 0 }}
                                               whileInView={{ width: `${s.value}%` }}
                                               viewport={{ once: true }}
                                               transition={{delay: 0.3 + i * 0.1, duration: 0.8}}
                                               className={`h-full ${s.color}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                 </div> 
              </motion.div>
            </div>
        </section>
    )
}

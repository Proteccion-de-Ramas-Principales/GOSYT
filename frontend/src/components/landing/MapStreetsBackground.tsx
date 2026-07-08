import { memo } from "react";

interface RectItem {
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  fill: string;
}

interface PathItem {
  d: string;
  stroke: string;
  strokeWidth: number;
  strokeLinecap?: "round" | "inherit" | "butt" | "square";
  strokeDasharray?: string;
  fill?: string;
}

interface LineItem {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const RECTS: RectItem[] = [
  { x: 15, y: 15, width: 80, height: 35, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 110, y: 10, width: 120, height: 40, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 245, y: 15, width: 90, height: 35, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 350, y: 20, width: 130, height: 50, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 15, y: 65, width: 60, height: 65, rx: 3, fill: "rgba(255, 255, 255, 0.015)" },
  { x: 350, y: 85, width: 70, height: 70, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 435, y: 85, width: 50, height: 45, rx: 3, fill: "rgba(255, 255, 255, 0.015)" },
  { x: 15, y: 145, width: 95, height: 40, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 15, y: 200, width: 70, height: 40, rx: 3, fill: "rgba(255, 255, 255, 0.02)" },
  { x: 250, y: 210, width: 110, height: 30, rx: 3, fill: "rgba(255, 255, 255, 0.015)" },
];

const PATHS: PathItem[] = [
  { d: "M -10,55 L 510,55 M -10,135 L 510,135", stroke: "rgba(255,255,255,0.04)", strokeWidth: 12, strokeLinecap: "round" },
  { d: "M 100,-10 L 100,260 M 340,-10 L 340,260", stroke: "rgba(255,255,255,0.04)", strokeWidth: 12, strokeLinecap: "round" },
  { d: "M -20,220 Q 180,180 280,100 T 520,10", stroke: "rgba(0, 164, 196, 0.06)", strokeWidth: 14, fill: "none" },
  { d: "M -20,220 Q 180,180 280,100 T 520,10", stroke: "rgba(255, 255, 255, 0.03)", strokeWidth: 2, strokeDasharray: "4 4", fill: "none" },
];

const LINES: LineItem[] = [
  { x1: 0, y1: 55, x2: 500, y2: 55 },
  { x1: 0, y1: 135, x2: 500, y2: 135 },
  { x1: 100, y1: 95, x2: 340, y2: 95 },
  { x1: 0, y1: 190, x2: 210, y2: 190 },
  { x1: 100, y1: 0, x2: 100, y2: 250 },
  { x1: 340, y1: 0, x2: 340, y2: 250 },
  { x1: 238, y1: 0, x2: 238, y2: 135 },
  { x1: 428, y1: 55, x2: 428, y2: 250 },
  { x1: 160, y1: 135, x2: 160, y2: 250 },
];

export const MapStreetsBackground = memo(function MapStreetsBackground() {
  return (
    <svg className="map-streets-bg" viewBox="0 0 500 250" fill="none" xmlns="http://www.w3.org/2000/svg">
      {RECTS.map((r, i) => (
        <rect key={`rect-${i}`} x={r.x} y={r.y} width={r.width} height={r.height} rx={r.rx} fill={r.fill} />
      ))}
      
      {PATHS.map((p, i) => (
        <path
          key={`path-${i}`}
          d={p.d}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap={p.strokeLinecap}
          strokeDasharray={p.strokeDasharray}
          fill={p.fill}
        />
      ))}

      <g stroke="rgba(255, 255, 255, 0.07)" strokeWidth="1.5" strokeLinecap="round">
        {LINES.map((l, i) => (
          <line key={`line-${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
        ))}
      </g>
    </svg>
  );
});

"use client";
import type { Values } from "@/data/labsData";

const C = { on: "#22d3ee", off: "#334155", ok: "#22c55e", bad: "#ef4444", warn: "#f59e0b", face: "#1e293b", top: "#334155", side: "#0f172a" };
const Box = ({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label?: string }) => <g stroke="#475569">
  <path d={`M${x} ${y}l14 -10h${w}l-14 10z`} fill={C.top} /><path d={`M${x + w} ${y}l14 -10v${h}l-14 10z`} fill={C.side} />
  <rect x={x} y={y} width={w} height={h} fill={C.face} />{label && <text x={x + w / 2} y={y + h + 14}>{label}</text>}
</g>;
const Pipe = ({ d, on, color = C.on }: { d: string; on: boolean; color?: string }) => <g fill="none">
  <path d={d} stroke={C.off} strokeWidth="10" />{on && <path d={d} stroke={color} strokeWidth="4" className="flow" />}
</g>;
const Rotor = ({ x, y, speed, reverse }: { x: number; y: number; speed: number; reverse?: boolean }) => <g transform={`translate(${x} ${y})`}>
  <circle r="17" fill={C.side} stroke="#94a3b8" />
  <path d="M-13 0H13M0 -13V13" stroke={speed ? C.on : C.off} strokeWidth="4" style={speed ? { animation: `spin ${1.5 / speed}s linear infinite ${reverse ? "reverse" : ""}` } : undefined} />
</g>;
const Lamp = ({ x, y, on, color = C.ok, label }: { x: number; y: number; on: boolean; color?: string; label: string }) => <g>
  <circle cx={x} cy={y} r="5" fill={on ? color : C.off} className={on && color === C.bad ? "blink" : ""} /><text x={x} y={y + 16}>{label}</text>
</g>;

export default function PlantView({ plant, v, fault, dmz, level }: { plant: string; v: Values; fault: boolean; dmz: boolean; level: number }) {
  let scene;
  if (plant === "water-plant") {
    const intake = v["40001"] === "OPEN", drain = v["40002"] === "OPEN", dose = v["40005"] !== "OFF" && Number(v["40003"]) > 0;
    scene = <>
      <Pipe d="M10 70H150" on={intake} /><Rotor x={70} y={70} speed={intake ? 1 : 0} />
      <Box x={150} y={50} w={130} h={130} label={`Tank ${level}%`} />
      <rect x="152" width="126" y={178 - level * 1.26} height={level * 1.26} fill={level >= 95 ? C.bad : C.on} opacity=".55" style={{ transition: "all 1s" }} />
      <Pipe d="M280 165H430" on={drain} /><Rotor x={340} y={165} speed={drain ? 1 : 0} />
      <Pipe d="M215 8V48" on={dose} color={Number(v["40003"]) > 4 ? C.bad : C.ok} /><text x="265" y="20">Cl₂ {v["40003"]} ppm</text>
      <Lamp x={110} y={45} on={intake} label="Intake" /><Lamp x={390} y={140} on={drain} label="Drain" />
    </>;
  } else if (plant === "power-substation") {
    const a = v.BKR_01 === "CLOSED", b = v.BKR_02 === "CLOSED", fed = a || b;
    const breaker = (y: number, closed: boolean, name: string) => <g><path d={`M170 ${y}l60 ${closed ? 0 : -28}`} stroke={closed ? C.ok : C.bad} strokeWidth="6" style={{ transition: "all .4s" }} /><text x="200" y={y + 18}>{name} {closed ? "CLOSED" : "OPEN"}</text></g>;
    scene = <>
      <Pipe d="M10 60H170" on color={C.warn} /><Pipe d="M10 140H170" on color={C.warn} />{breaker(60, a, "BKR_01")}{breaker(140, b, "BKR_02")}
      <Pipe d="M230 60H290V100" on={a} color={C.warn} /><Pipe d="M230 140H290V100" on={b} color={C.warn} /><Pipe d="M290 100H340" on={fed} color={C.warn} />
      <Box x={340} y={70} w={55} h={60} label={`${fed ? v.VOLT_SP : 0} kV`} /><Lamp x={420} y={90} on={fed} label="Load" /><Lamp x={420} y={140} on={v.RELAY_01 === "DISABLED"} color={C.bad} label="Relay off" />
    </>;
  } else if (plant === "smart-factory") {
    const stop = v.ESTOP === "ENGAGED", hz = stop ? 0 : Number(v.FREQ_01), back = v.CONV_DIR === "REVERSE";
    scene = <>
      <Box x={40} y={125} w={340} h={25} label={`Conveyor ${back ? "REVERSE" : "FORWARD"} · ${hz} Hz`} />
      <path d="M45 118H375" stroke="#d97706" strokeWidth="16" strokeDasharray="22 40" style={hz ? { animation: `flow ${45 / hz}s linear infinite ${back ? "reverse" : ""}` } : undefined} />
      <Rotor x={60} y={137} speed={hz / 45} reverse={back} /><Rotor x={360} y={137} speed={hz / 45} reverse={back} />
      <Box x={180} y={30} w={60} h={40} label="VFD motor" /><circle cx="210" cy="50" r="30" fill={C.bad} opacity={hz > 60 ? 0.35 : 0} className="blink" /><Rotor x={210} y={50} speed={hz / 45} />
      <path d="M120 90V118M300 90V118" stroke={v.INTERLOCK === "BYPASSED" ? C.bad : C.ok} strokeWidth="5" /><text x="120" y="84">Gate</text>
      <Lamp x={410} y={70} on={stop} color={C.bad} label="E-STOP" />
    </>;
  } else if (plant === "pipeline-station") {
    const run = v.COMP_01 === "RUNNING", open = v.VALVE_01 !== "CLOSED", psi = Number(v.PRESS_SP), high = run && psi > 1000, vent = high && v.RELIEF_01 === "AUTO";
    scene = <>
      <Pipe d="M10 130H110" on={run} /><Box x={110} y={100} w={70} h={60} label="Compressor" /><Rotor x={145} y={130} speed={run ? psi / 850 : 0} />
      <Pipe d="M194 130H430" on={run && open} color={high ? C.bad : C.on} />
      <Pipe d="M260 130V60" on={vent} color={C.warn} />{vent && <path d="M260 55q-20 -20 -4 -35M260 55q25 -18 6 -40" stroke="#e2e8f0" fill="none" className="flow" strokeWidth="3" />}
      <Lamp x={285} y={70} on={v.RELIEF_01 === "BLOCKED"} color={C.bad} label="Relief blocked" /><Lamp x={350} y={112} on={!open} color={C.bad} label="Valve shut" /><Lamp x={145} y={60} on={v.ESD === "DISABLED"} color={C.bad} label="ESD off" />
      <text x="330" y="175">{run ? psi : 300} PSI set</text>
    </>;
  } else {
    const auto = v.AI_MODE === "AUTONOMOUS", bad = v.MAINT_NOTE === "INJECTED", act = auto && bad;
    scene = <>
      <Box x={30} y={70} w={80} h={60} label="Note feed" /><Pipe d="M124 100H180" on color={bad ? C.bad : C.on} />
      <Box x={180} y={70} w={80} h={60} label={`Copilot ${auto ? "AUTO" : "advises"}`} /><Rotor x={220} y={100} speed={auto ? 2 : 0.5} />
      <Pipe d="M274 100H340" on={auto} color={act ? C.bad : C.on} />
      <Box x={340} y={55} w={65} h={90} label={`Boiler ${act ? 232 : 180}°C`} /><path d="M355 135q15 -40 30 0z" fill={act ? C.bad : C.warn} className="blink" />
      <Lamp x={220} y={30} on={Number(v.ANOMALY_LIMIT) >= 100} color={C.bad} label="Detector blind" />
    </>;
  }
  return <svg viewBox="0 0 450 250" role="img" aria-label={`Live ${plant} process view`} className="w-full rounded border border-slate-800 bg-[#0b1220]">
    <style>{`text{stroke:none;fill:#cbd5e1;font:10px monospace;text-anchor:middle}.flow{stroke-dasharray:10 8;animation:flow .7s linear infinite}@keyframes flow{to{stroke-dashoffset:-62}}@keyframes spin{to{transform:rotate(360deg)}}.blink{animation:blink .8s steps(2) infinite}@keyframes blink{50%{opacity:.15}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}`}</style>
    {scene}
    <Box x={20} y={205} w={90} h={28} /><text x="45" y="223">PLC</text><Lamp x={70} y={216} on={!fault} label="RUN" /><Lamp x={95} y={216} on={fault} color={C.bad} label="FLT" />
    <g opacity={dmz ? 1 : 0.35}><rect x="300" y="205" width="130" height="28" fill="none" stroke={dmz ? C.ok : C.bad} strokeDasharray={dmz ? "" : "5 5"} /><text x="365" y="223">L3.5 DMZ {dmz ? "ENFORCING" : "OPEN"}</text></g>
  </svg>;
}

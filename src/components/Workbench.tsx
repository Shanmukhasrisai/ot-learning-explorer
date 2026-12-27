"use client";
import { useEffect, useState, type ReactNode } from "react";
import type { LabSector, Tile, Values } from "@/data/labsData";

export type Entry = { at: string; line: string; out: string };
type Props = { lab: LabSector; values: Values; tiles: Tile[]; history: Entry[]; send: (line: string) => void; terminal: ReactNode };
const tabs = ["Terminal", "PLC", "SCADA", "Trends", "Analyzer"];
const protocols: Record<string, [name: string, port: number, read: string, write: string]> = {
  "water-plant": ["modbus", 502, "FC03 Read Holding Registers", "FC06 Write Single Register"],
  "power-substation": ["dnp3", 20000, "Read Class 0", "Direct Operate"],
  "smart-factory": ["cip", 44818, "Get_Attribute_Single", "Set_Attribute_Single"],
  "pipeline-station": ["opcua", 4840, "ReadRequest", "WriteRequest"],
  "ai-copilot": ["http", 443, "GET value", "POST set value"],
};
const hex = (n: number) => n.toString(16).padStart(4, "0").replace(/(..)(..)/, "$1 $2");

export default function Workbench({ lab, values, tiles, history, send, terminal }: Props) {
  const [tab, setTab] = useState("Terminal");
  const [mode, setMode] = useState("RUN");
  const [scan, setScan] = useState(0);
  const [trend, setTrend] = useState<number[][]>([]);
  const [acked, setAcked] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [picked, setPicked] = useState(0);
  const [draft, setDraft] = useState<Values>({});
  const numbers = tiles.map((t) => parseFloat(t.value));
  const sample = JSON.stringify(numbers);
  useEffect(() => {
    const id = setInterval(() => {
      if (mode === "RUN") setScan((s) => s + 1);
      setTrend((t) => [...t.slice(-39), JSON.parse(sample)]);
    }, 1000);
    return () => clearInterval(id);
  }, [mode, sample]);

  const [proto, port, readName, writeName] = protocols[lab.id.replace(/-\d+$/, "")];
  const keys = Object.keys(lab.registers);
  const packets = history.flatMap((h) => {
    const [cmd, reg = "", val = ""] = h.line.trim().split(/\s+/);
    const op = cmd.toLowerCase();
    if (!["read", "write", "scan"].includes(op)) return [];
    const key = keys.find((k) => k.toLowerCase() === reg.toLowerCase());
    const isWrite = op === "write";
    const address = Math.max(0, keys.indexOf(key ?? keys[0]));
    const raw = ["OPEN", "ON", "MANUAL"].includes(val.toUpperCase()) ? 1 : Number(val) || 0;
    const bytes = proto === "modbus" ? `00 01 00 00 00 06 01 ${isWrite ? "06" : "03"} ${hex(address)} ${hex(isWrite ? Math.max(0, Math.round(raw)) : 1)}` : "";
    const request = { at: h.at, src: "10.0.35.8", dst: `10.0.1.10:${port}`, info: `${isWrite ? writeName : readName} ${key ?? "all"} ${val}`.trim(), bytes };
    const reply = { at: h.at, src: request.dst, dst: request.src, info: `Response: ${h.out.split("\n")[0]}`, bytes: "" };
    return [request, reply];
  });
  const shown = packets.filter(() => !filter.trim() || filter.trim().toLowerCase() === proto);
  const alarms = tiles.filter((t) => t.alarm);
  const cell = "border-b border-slate-800 p-1 text-left";
  const btn = "rounded border border-slate-700 px-2 py-1";

  return <section className="rounded border border-slate-800 bg-[#161b22] p-2 font-mono text-xs">
    <div role="tablist" className="mb-2 flex flex-wrap gap-1">{tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? "bg-cyan-900 text-white" : ""}`}>{t}{t === "SCADA" && alarms.length ? ` (${alarms.length})` : ""}</button>)}</div>
    <div className={tab === "Terminal" ? "" : "hidden"}>{terminal}</div>
    {tab !== "Terminal" && <div className="h-[30rem] overflow-auto">
      {tab === "PLC" && <>
        <div className="mb-2 flex flex-wrap items-center gap-2">Mode {["RUN", "PROGRAM", "STOP"].map((m) => <button key={m} onClick={() => setMode(m)} className={`${btn} ${mode === m ? "text-cyan-300" : ""}`}>{m}</button>)}<span>Scan #{scan}</span><span className="text-slate-500">(mode is a display only)</span></div>
        <table className="w-full"><thead><tr>{["Address", "Point", "Live", "Write"].map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
          <tbody>{keys.map((k) => { const r = lab.registers[k]; const d = draft[k] ?? values[k]; return <tr key={k}><td className={cell}>{k}</td><td className={cell}>{r.label}</td><td className={`${cell} text-cyan-300`}>● {values[k]} {r.unit}</td>
            <td className={cell}>{r.options ? <select aria-label={`Set ${k}`} value={d} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="bg-black">{r.options.map((o) => <option key={o}>{o}</option>)}</select> : <input aria-label={`Set ${k}`} value={d} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="w-16 bg-black px-1" />} <button className={btn} onClick={() => send(`write ${k} ${d}`)}>Write</button> <button className={btn} onClick={() => send(`read ${k}`)}>Read</button></td></tr>; })}</tbody></table>
      </>}
      {tab === "SCADA" && <>
        <p className={alarms.length ? "text-red-400" : "text-green-400"}>Process health: {alarms.length ? "ABNORMAL" : "NORMAL"}</p>
        <h3 className="mt-2 font-bold">Active alarms</h3>
        {alarms.map((a) => <div key={a.label} className={`${cell} flex justify-between ${acked.includes(a.label + a.value) ? "text-amber-300" : "text-red-400"}`}><span>{a.label}: {a.value}</span><button className={btn} onClick={() => setAcked([...acked, a.label + a.value])}>{acked.includes(a.label + a.value) ? "Acknowledged" : "Ack"}</button></div>)}
        <h3 className="mt-2 font-bold">Event historian</h3>
        {[...history].reverse().map((h, i) => <div key={i} className={cell}>{h.at} · {h.line} → {h.out.split("\n")[0].slice(0, 80)}</div>)}
      </>}
      {tab === "Trends" && tiles.map((t, i) => { if (Number.isNaN(numbers[i])) return null; const series = trend.map((s) => s[i]); const max = Math.max(1, ...series, numbers[i]) * 1.1; return <div key={t.label} className="mb-2"><div className="flex justify-between"><span>{t.label}</span><b className={t.alarm ? "text-red-400" : "text-cyan-300"}>{t.value}</b></div>
        <meter className="w-full" min={0} max={max} value={numbers[i]} />
        <svg viewBox="0 0 390 40" preserveAspectRatio="none" className="h-10 w-full bg-black"><polyline fill="none" stroke={t.alarm ? "#ef4444" : "#22d3ee"} strokeWidth="1.5" points={series.map((n, x) => `${x * 10},${38 - (n / max) * 36}`).join(" ")} /></svg></div>; })}
      {tab === "Analyzer" && <>
        <input aria-label="Display filter" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Display filter, e.g. ${proto}`} className="mb-2 w-full rounded border border-slate-700 bg-black p-1" />
        <p className="text-slate-500">Simulated capture. Use read, write or scan to create traffic.</p>
        <table className="w-full"><tbody>{shown.map((p, i) => <tr key={i} onClick={() => setPicked(i)} className={`cursor-pointer ${picked === i ? "bg-cyan-950" : ""}`}><td className={cell}>{p.at}</td><td className={cell}>{p.src}</td><td className={cell}>{p.dst}</td><td className={cell}>{proto.toUpperCase()}</td><td className={cell}>{p.info}</td></tr>)}</tbody></table>
        {shown[picked] && <pre className="mt-2 whitespace-pre-wrap rounded bg-black p-2">{`Source: ${shown[picked].src}\nDestination: ${shown[picked].dst}\nProtocol: ${proto}\nInfo: ${shown[picked].info}${shown[picked].bytes ? `\nMBAP + PDU: ${shown[picked].bytes}` : ""}`}</pre>}
      </>}
    </div>}
  </section>;
}

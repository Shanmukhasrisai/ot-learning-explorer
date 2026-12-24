"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { labsData, type LabSector, type Values } from "@/data/labsData";
import { lessons } from "@/data/lessons";
import { loadProgress, saveProgress, type Progress } from "@/data/progress";

const card = "rounded border border-slate-800 bg-[#161b22] p-3";
const button = "rounded bg-blue-600 px-3 py-1 text-xs font-bold text-white";
const defaults = (lab: LabSector): Values => Object.fromEntries(Object.entries(lab.registers).map(([k, r]) => [k, r.initial]));

export default function LabPage() {
  const { id } = useParams();
  const lab = labsData.find((l) => l.id === id);
  return lab ? <Range key={lab.id} lab={lab} /> : <main className="p-8">Lab not found. <Link href="/labs">Back to labs</Link></main>;
}

function Range({ lab }: { lab: LabSector }) {
  const [values, setValues] = useState(() => defaults(lab));
  const [logs, setLogs] = useState([`Connected to ${lab.name} (simulated). Type help.`]);
  const [input, setInput] = useState("");
  const [flag, setFlag] = useState("");
  const [message, setMessage] = useState("");
  const [dmz, setDmz] = useState(false);
  const [saved, setSaved] = useState<Progress[string]>({});
  const [done, setDone] = useState<string[]>([]);
  const lesson = lessons[lab.id];
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => setSaved(loadProgress()[lab.id] ?? {}), [lab.id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [logs]);

  const tiles = lab.telemetry(values);
  const alarms = tiles.filter((t) => t.alarm);
  const record = (patch: Progress[string]) => { saveProgress(lab.id, patch); setSaved((s) => ({ ...s, ...patch })); };
  const find = (name = "") => Object.keys(lab.registers).find((k) => k.toLowerCase() === name.toLowerCase());

  const write = (name?: string, raw?: string) => {
    const key = find(name);
    if (!name || !raw) return "Usage: write <reg> <val>";
    if (!key) return "Invalid register. Try scan.";
    const r = lab.registers[key];
    const value = r.options ? raw.toUpperCase() : raw;
    const num = Number(value);
    if (r.options ? !r.options.includes(value) : !(num >= r.min! && num <= r.max!))
      return `Invalid value. Expected ${r.options?.join(" | ") ?? `${r.min} to ${r.max}`}`;
    if (dmz) return "BLOCKED by DMZ firewall: unauthorized write denied and logged.";
    setValues((v) => ({ ...v, [key]: value }));
    const hit = key === lab.goal.reg && (r.options ? value === lab.goal.value : num === Number(lab.goal.value));
    return `OK: ${key} = ${value}${hit ? `\n*** OBJECTIVE REACHED. FLAG: ${lab.flag} ***\nNow submit it, then defend.` : ""}`;
  };

  const run = (line: string) => {
    const [cmd = "", a, b, ...rest] = line.trim().split(/\s+/);
    switch (cmd.toLowerCase()) {
      case "help": return "help, scan, inspect, read <reg>, write <reg> <val>, pcap, mitre, firewall enable-dmz, reset";
      case "scan": return `${lab.protocol}: ${Object.keys(lab.registers).join(", ")}`;
      case "inspect": return Object.entries(lab.registers).map(([k, r]) => `${k}  ${r.label}  [${r.options?.join("|") ?? `${r.min}-${r.max} ${r.unit ?? ""}`}]`).join("\n");
      case "read": { const k = find(a); return k ? `${k} = ${values[k]} ${lab.registers[k].unit ?? ""}` : "Invalid register."; }
      case "write": return rest.length ? "Usage: write <reg> <val>" : write(a, b);
      case "pcap": return ["SIMULATED CAPTURE", ...lab.pcap].join("\n");
      case "mitre": return ["MITRE ATT&CK for ICS", ...lab.mitre].join("\n");
      case "firewall":
        if (a?.toLowerCase() !== "enable-dmz") return "Usage: firewall enable-dmz";
        setDmz(true); setValues(defaults(lab)); record({ defended: true });
        return "DMZ rules enabled. Process restored to safe values; further writes are blocked.";
      case "reset": setValues(defaults(lab)); setDmz(false); setDone([]); return "Simulation reset. Saved progress kept.";
      default: return "Unknown command. Type help.";
    }
  };

  const next = lesson.steps.findIndex((s) => !done.includes(s.cmd));
  const submit = (line: string) => {
    if (!line.trim()) return;
    const out = run(line);
    const typed = line.trim().replace(/\s+/g, " ").toLowerCase();
    if (!/^(BLOCKED|Invalid|Unknown|Usage)/.test(out)) setDone((d) => [...d, ...lesson.steps.filter((s) => s.cmd.toLowerCase() === typed).map((s) => s.cmd)]);
    setLogs((l) => [...l, `> ${line}`, out]);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-[#0d1117] p-4 text-slate-300">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><Link href="/labs" className="text-xs text-blue-400">← All labs</Link><h1 className="text-xl font-bold text-white">{lab.name} · {lab.protocol}</h1><p className="text-sm">{lab.description}</p></div>
        <span className={`rounded border px-2 py-1 font-mono text-xs ${dmz ? "border-green-500 text-green-400" : "border-red-500 text-red-400"}`}>LEVEL 3.5 DMZ: {dmz ? "ENFORCING" : "OPEN"}</span>
      </div>
      <div role="status" className={`mb-3 rounded border p-2 font-mono text-xs ${alarms.length ? "border-red-500 bg-red-950/40 text-red-300" : "border-green-800 text-green-400"}`}>
        {alarms.length ? `ALARM: ${alarms.map((t) => `${t.label} ${t.value}`).join(" | ")}` : "All process values normal"}
      </div>
      <section className={`${card} mb-4`}>
        <h2 className="font-bold text-white">Guided mission · Level {lesson.level}</h2>
        <p className="my-2 text-sm">{lesson.basics}</p>
        {next >= 0 ? <div className="text-sm">
          <p className="text-blue-400">Step {next + 1} of {lesson.steps.length}: {lesson.steps[next].task}</p>
          <p>Type <code className="rounded bg-black px-1 text-green-400">{lesson.steps[next].cmd}</code> and press Enter.</p>
        </div> : <p className="text-sm text-green-400">Mission steps complete. Check that your flag is submitted.</p>}
        <details className="mt-2 text-sm"><summary className="cursor-pointer">What I learned ({lesson.steps.filter((s) => done.includes(s.cmd)).length})</summary>
          <ul className="list-disc pl-5">{lesson.steps.filter((s) => done.includes(s.cmd)).map((s) => <li key={s.cmd}><b>{s.task}:</b> {s.learn}</li>)}</ul>
        </details>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map((t) => <div key={t.label} className={`${card} ${t.alarm ? "!border-red-500" : ""}`}>
              <div className="text-xs uppercase text-slate-500">{t.label}</div>
              <div className={`font-mono text-lg ${t.alarm ? "text-red-400" : "text-green-400"}`}>{t.value}</div>
              {t.level !== undefined && <div className="mt-2 h-2 bg-slate-800"><div className={`h-2 ${t.alarm ? "bg-red-500" : "bg-blue-500"}`} style={{ width: `${t.level}%` }} /></div>}
            </div>)}
          </div>
          <details className={card}><summary className="cursor-pointer font-bold">Hints</summary>{lab.hints.map((h, i) => <details key={h} className="mt-2 text-sm"><summary>Hint {i + 1}</summary>{h}</details>)}</details>
          <form className={card} onSubmit={(e) => { e.preventDefault(); const ok = flag.trim().toLowerCase() === lab.flag.toLowerCase(); if (ok) record({ flag: lab.flag }); setMessage(ok ? "Correct flag: +100" : "Incorrect flag."); }}>
            <label htmlFor="flag" className="text-sm font-bold">Flag submission</label>
            <div className="mt-2 flex gap-2"><input id="flag" value={flag} onChange={(e) => setFlag(e.target.value)} placeholder="OT{...}" className="min-w-0 flex-1 rounded border border-slate-700 bg-black px-2 text-sm" /><button className={button}>Submit</button></div>
            <p className="mt-1 text-xs">{message || (saved.flag ? `Captured: ${saved.flag}` : "Red team: reach the objective to reveal the flag.")}</p>
            <p className="text-xs">Blue team: {saved.defended ? "defence deployed (+50)" : "run firewall enable-dmz"}</p>
          </form>
        </section>
        <section className="flex h-[30rem] flex-col rounded border border-slate-800 bg-black font-mono text-xs">
          <div className="flex-1 space-y-2 overflow-y-auto p-3">{logs.map((l, i) => <pre key={i} className="whitespace-pre-wrap break-words">{l}</pre>)}<div ref={end} /></div>
          <form className="flex gap-2 border-t border-slate-800 p-3" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
            <span className="text-green-500">ot-lab$</span><input aria-label="Terminal command" value={input} onChange={(e) => setInput(e.target.value)} className="min-w-0 flex-1 bg-transparent text-white outline-none" placeholder="Type a command here" />
            <button className={button}>Run</button>
          </form>
        </section>
      </div>
      {saved.flag && saved.defended && <section className={`${card} mt-4 !border-green-700`}>
        <h2 className="font-bold text-white">Post-lab debrief</h2><p className="my-2 text-sm"><b>Root cause:</b> {lab.debrief.cause}</p>
        <ul className="list-disc pl-5 text-sm">{lab.debrief.fix.map((f) => <li key={f}>{f}</li>)}</ul>
      </section>}
    </main>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { type LabSector, type Values } from "@/data/labsData";
import { allLabs } from "@/data/challenges";
import { lessons } from "@/data/lessons";
import PlantView from "@/components/PlantView";
import Workbench, { type Entry } from "@/components/Workbench";
import { loadProgress, saveProgress, type Progress } from "@/data/progress";

const card = "rounded border border-slate-800 bg-[#161b22] p-3";
const button = "rounded bg-blue-600 px-3 py-1 text-xs font-bold text-white";
const defaults = (lab: LabSector): Values => Object.fromEntries(Object.entries(lab.registers).map(([k, r]) => [k, r.initial]));

export default function LabPage() {
  const { id } = useParams();
  const lab = allLabs.find((l) => l.id === id);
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
  // Challenges guide reconnaissance only, so the answer is not given away.
  const lesson = lessons[lab.id] ?? { level: "Challenge", basics: `Objective: ${lab.description}`, steps: lessons[lab.id.replace(/-\d+$/, "")].steps.slice(0, 4) };
  const session = useRef<Promise<string>>(Promise.resolve(""));
  const busy = useRef(false);
  const post = async (body: object) => {
    try {
      const res = await fetch(`/api/labs/${lab.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return await res.json();
    } catch { return { error: "Lab service unreachable." }; }
  };
  const api = async (body: object) => post({ ...body, session: await session.current });
  const newSession = () => {
    session.current = post({ action: "start" }).then((data) => {
      if (data.error) setMessage(data.error);
      return data.session ?? "";
    });
  };
  useEffect(() => { newSession(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const submitFlag = async () => {
    const data = await api({ action: "submit", flag });
    if (data.correct) record({ flag: flag.trim() });
    setMessage(data.correct ? (data.awarded ? "Correct flag: +100. To finish the lab, run firewall enable-dmz." : "Correct. Already scored.") : data.error ?? "Incorrect flag.");
  };
  const [history, setHistory] = useState<Entry[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => setSaved(loadProgress()[lab.id] ?? {}), [lab.id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [logs]);

  const tiles = lab.telemetry(values);
  const alarms = tiles.filter((t) => t.alarm);
  const record = (patch: Progress[string]) => { saveProgress(lab.id, patch); setSaved((s) => ({ ...s, ...patch })); };
  const find = (name = "") => Object.keys(lab.registers).find((k) => k.toLowerCase() === name.toLowerCase());

  const write = async (name?: string, raw?: string) => {
    const reg = find(name);
    if (!name || !raw) return "Usage: write <reg> <val>";
    if (!reg) return "Invalid register. Try scan.";
    const data = await api({ action: "write", reg, value: raw });
    if (data.error) return data.error.startsWith("BLOCKED") ? data.error : `Invalid request: ${data.error}`;
    setValues(data.values);
    return `OK: ${reg} = ${data.value}${data.flag ? `\n*** OBJECTIVE REACHED ***\nFLAG: ${data.flag}\nSubmit it, then defend.` : ""}`;
  };

  const run = async (line: string): Promise<string> => {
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
        {
        const data = await api({ action: "firewall" });
        if (data.error) return `Invalid request: ${data.error}`;
        setDmz(true); setValues(data.values); record({ defended: true });
        }
        return "DMZ rules enabled. Process restored to safe values; further writes are blocked.";
      case "reset": setValues(defaults(lab)); setDmz(false); setDone([]); newSession(); return "Simulation reset. Saved progress kept.";
      default: return "Unknown command. Type help.";
    }
  };

  const next = lesson.steps.findIndex((s) => !done.includes(s.cmd));
  const submit = async (line: string) => {
    if (!line.trim() || busy.current) return;
    busy.current = true;
    const out = await run(line);
    busy.current = false;
    const typed = line.trim().replace(/\s+/g, " ").toLowerCase();
    if (!/^(BLOCKED|Invalid|Unknown|Usage)/.test(out)) setDone((d) => [...d, ...lesson.steps.filter((s) => s.cmd.toLowerCase() === typed).map((s) => s.cmd)]);
    setLogs((l) => [...l, `> ${line}`, out]);
    setHistory((h) => [...h.slice(-99), { at: new Date().toLocaleTimeString("en-GB"), line, out }]);
    setInput("");
  };

  return (
    <main className="min-h-screen bg-[#0d1117] p-4 text-slate-300">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><Link href="/labs" className="text-xs text-blue-400">← All labs</Link><h1 className="text-xl font-bold text-white">{lab.name} · {lab.protocol}</h1><p className="text-sm">{lab.description}</p><p className="text-xs text-amber-300">Real world: {lab.realWorld}</p></div>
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
        </div> : <p className="text-sm text-green-400">Guided steps complete. Reach the objective, submit the flag, then defend.</p>}
        <details className="mt-2 text-sm"><summary className="cursor-pointer">What I learned ({lesson.steps.filter((s) => done.includes(s.cmd)).length})</summary>
          <ul className="list-disc pl-5">{lesson.steps.filter((s) => done.includes(s.cmd)).map((s) => <li key={s.cmd}><b>{s.task}:</b> {s.learn}</li>)}</ul>
        </details>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3">
          <PlantView plant={lab.id.replace(/-\d+$/, "")} v={values} fault={alarms.length > 0} dmz={dmz} level={tiles[0].level ?? 0} />
          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map((t) => <div key={t.label} className={`${card} ${t.alarm ? "!border-red-500" : ""}`}>
              <div className="text-xs uppercase text-slate-500">{t.label}</div>
              <div className={`font-mono text-lg ${t.alarm ? "text-red-400" : "text-green-400"}`}>{t.value}</div>
              {t.level !== undefined && <div className="mt-2 h-2 bg-slate-800"><div className={`h-2 ${t.alarm ? "bg-red-500" : "bg-blue-500"}`} style={{ width: `${t.level}%` }} /></div>}
            </div>)}
          </div>
          <details className={card}><summary className="cursor-pointer font-bold">Hints</summary>{lab.hints.map((h, i) => <details key={h} className="mt-2 text-sm"><summary>Hint {i + 1}</summary>{h}</details>)}</details>
          <form className={card} onSubmit={(e) => { e.preventDefault(); void submitFlag(); }}>
            <label htmlFor="flag" className="text-sm font-bold">Flag submission</label>
            <div className="mt-2 flex gap-2"><input id="flag" value={flag} onChange={(e) => setFlag(e.target.value)} placeholder="OT{...}" className="min-w-0 flex-1 rounded border border-slate-700 bg-black px-2 text-sm" /><button className={button}>Submit</button></div>
            <p className="mt-1 text-xs">{message || (saved.flag ? `Captured: ${saved.flag}` : "Red team: reach the objective to reveal the flag.")}</p>
            <p className="text-xs">Blue team: {saved.defended ? "defence deployed (+50)" : "run firewall enable-dmz"}</p>
          </form>
        </section>
        <Workbench lab={lab} values={values} tiles={tiles} history={history} send={(line) => void submit(line)} terminal={
        <div className="flex h-[30rem] flex-col bg-black">
          <div className="flex-1 space-y-2 overflow-y-auto p-3">{logs.map((l, i) => <pre key={i} className="whitespace-pre-wrap break-words">{l}</pre>)}<div ref={end} /></div>
          <form className="flex gap-2 border-t border-slate-800 p-3" onSubmit={(e) => { e.preventDefault(); void submit(input); }}>
            <span className="text-green-500">ot-lab$</span><input aria-label="Terminal command" value={input} onChange={(e) => setInput(e.target.value)} className="min-w-0 flex-1 bg-transparent text-white outline-none" placeholder="Type a command here" />
            <button className={button}>Run</button>
          </form>
        </div>
        } />
      </div>
      {saved.flag && saved.defended && <section className={`${card} mt-4 !border-green-700`}>
        <h2 className="font-bold text-white">✓ Lab solved · Post-lab debrief</h2>
        <button type="button" className={`${button} mt-2`} onClick={() => navigator.clipboard.writeText(`I solved "${lab.name}" in OT Atlas, a simulated OT/ICS cyber range: attack, defend, debrief. https://github.com/Shanmukhasrisai/ot-learning-explorer #OTSecurity #ICS #IEC62443`).then(() => setMessage("Result copied. Paste it into LinkedIn."))}>Copy result for LinkedIn</button><p className="my-2 text-sm"><b>Root cause:</b> {lab.debrief.cause}</p>
        <ul className="list-disc pl-5 text-sm">{lab.debrief.fix.map((f) => <li key={f}>{f}</li>)}</ul>
      </section>}
    </main>
  );
}

"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Terminal, ShieldAlert, CheckCircle, ArrowLeft } from "lucide-react";
import { labsData, LabSector } from "@/data/labsData";

export default function LabSimulation() {
  const { id } = useParams();
  const router = useRouter();
  const lab = labsData.find((l) => l.id === id);

  const [logs, setLogs] = useState<string[]>(["SYSTEM INITIALIZED...", "CONNECTION ESTABLISHED TO " + (lab?.name || "UNKNOWN")]);
  const [input, setInput] = useState("");
  const [registers, setRegisters] = useState(lab?.initialRegisters || {});
  const [isSecured, setIsSecured] = useState(false);
  const [flagInput, setFlagInput] = useState("");

  if (!lab) return <div className="bg-[#0d1117] h-screen text-white flex items-center justify-center">Lab not found.</div>;

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.toLowerCase().trim();
    let response = "";

    if (cmd === "help") {
      response = "Available: scan, inspect, read [reg], write [reg] [val], firewall enable-dmz, reset";
    } else if (cmd === "scan") {
      response = `Scanning ${lab.protocol}... Found registers: ${Object.keys(registers).join(", ")}`;
    } else if (cmd.startsWith("inspect")) {
      response = `Target: ${lab.name}. Hint: ${lab.redTeamHint}`;
    } else if (cmd.startsWith("read")) {
      const reg = cmd.split(" ")[1];
      response = registers[reg] ? `Register ${reg} = ${registers[reg]}` : "Invalid register.";
    } else if (cmd.startsWith("write")) {
      const [, reg, val] = cmd.split(" ");
      if (!reg || !val) {
        response = "Usage: write [reg] [val]";
      } else {
        setRegisters(prev => ({ ...prev, [reg]: val }));
        response = `Writing ${val} to ${reg}... Success.`;
        if (reg === lab.solvedRegister && val === lab.targetValue) {
          response += ` \n*** ACCESS GRANTED. FLAG: ${lab.flag} ***`;
        }
      }
    } else if (cmd === "firewall enable-dmz") {
      setIsSecured(true);
      response = "DMZ Firewall enabled. System hardened.";
      const solved = JSON.parse(localStorage.getItem("ot-labs-solved") || "[]");
      if (!solved.includes(lab.id)) {
        localStorage.setItem("ot-labs-solved", JSON.stringify([...solved, lab.id]));
      }
    } else if (cmd === "reset") {
      setRegisters(lab.initialRegisters);
      setIsSecured(false);
      response = "System state reset to defaults.";
    } else {
      response = `Command not recognized: ${cmd}`;
    }

    setLogs(prev => [...prev, `> ${input}`, response]);
    setInput("");
  };

  return (
    <main className="h-screen bg-[#0d1117] text-slate-300 flex flex-col">
      <header className="p-4 border-b border-slate-800 flex justify-between items-center bg-[#161b22]">
        <button onClick={() => router.push("/labs")} className="flex items-center gap-2 text-sm hover:text-white transition">
          <ArrowLeft size={16} /> Back to Hub
        </button>
        <div className="flex items-center gap-4">
          <span className={`text-xs font-mono px-2 py-1 rounded border ${isSecured ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'}`}>
            {isSecured ? 'STATUS: SECURED' : 'STATUS: VULNERABLE'}
          </span>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Process View */}
        <div className="w-1/2 border-r border-slate-800 p-8 flex flex-col items-center justify-center bg-slate-900/20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]" />
          
          <motion.div 
            animate={{ 
              scale: isSecured ? 1 : [1, 1.05, 1],
              opacity: isSecured ? 1 : [0.7, 1, 0.7] 
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={`p-12 rounded-full border-4 ${isSecured ? 'border-green-500' : 'border-red-500'} bg-[#0d1117] relative z-10`}
          >
            <div className="text-center">
              <Activity size={64} className={`mx-auto mb-4 ${isSecured ? 'text-green-500' : 'text-red-500'}`} />
              <h2 className="text-xl font-bold text-white">{lab.name}</h2>
              <p className="font-mono text-xs text-slate-500">{lab.protocol} Interface</p>
            </div>
          </motion.div>
          
          <div className="mt-12 grid grid-cols-2 gap-4 w-full max-w-md">
            {Object.entries(registers).map(([reg, val]) => (
              <div key={reg} className="p-3 bg-[#161b22] border border-slate-800 rounded flex justify-between font-mono text-xs">
                <span className="text-slate-500">{reg}</span>
                <span className="text-blue-400">{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Terminal View */}
        <div className="w-1/2 flex flex-col bg-black font-mono text-sm">
          <div className="p-2 bg-slate-800 text-xs flex items-center gap-2">
            <Terminal size={14} /> OT-TERMINAL v1.0.4 - Root Access
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-2 scrollbar-hide">
            {logs.map((log, i) => (
              <div key={i} className={log.startsWith('>') ? 'text-blue-400' : 'text-slate-400'}>
                {log}
              </div>
            ))}
          </div>

          <form onSubmit={handleCommand} className="p-4 border-t border-slate-800 flex gap-2">
            <span className="text-green-500">root@ot-lab:~#</span>
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="bg-transparent outline-none flex-1 text-white"
              autoFocus
              placeholder="type 'help'..."
            />
          </form>

          <div className="p-4 bg-[#161b22] border-t border-slate-800">
            <div className="flex items-center gap-3 mb-3">
              <ShieldAlert size={18} className="text-yellow-500" />
              <span className="text-xs uppercase font-bold">Flag Submission</span>
            </div>
            <div className="flex gap-2">
              <input 
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                className="bg-black border border-slate-700 rounded px-3 py-1 text-xs flex-1 outline-none focus:border-blue-500"
                placeholder="OT{...}"
              />
              <button 
                onClick={() => {
                  if(flagInput === lab.flag) {
                    setLogs(prev => [...prev, "CORRECT FLAG. SYSTEM ACCESS GRANTED."]);
                    setFlagInput("");
                  } else {
                    setLogs(prev => [...prev, "INVALID FLAG."]);
                  }
                }}
                className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-blue-500 transition"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

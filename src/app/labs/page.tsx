"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { labsData } from "@/data/labsData";
import { isSolved, loadProgress, score, type Progress } from "@/data/progress";

export default function LabsPage() {
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => setProgress(loadProgress()), []);
  return (
    <main className="min-h-screen bg-[#0d1117] p-8 text-slate-300">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-white">OT/ICS Cyber Range</h1>
        <p className="mb-6">Attack, then defend. All systems are simulated. Solved {labsData.filter((l) => isSolved(progress, l.id)).length}/{labsData.length} · Score {score(progress)}</p>
        <p className="mb-4 rounded border border-slate-800 bg-[#161b22] p-3 text-sm">New to OT? Do the labs in order: Water, Power, Factory, Pipeline, then the AI lab. A lab counts as solved after you submit its flag and run the defence command. They teach beginner foundations, not expert skills. Next, study IEC 62443 and the Purdue Model, then practise with Wireshark and OpenPLC on equipment you own. Never test a live system without written permission.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {labsData.map((lab) => <motion.div key={lab.id} whileHover={{ y: -3 }} className="rounded-xl border border-slate-800 bg-[#161b22] p-5">
            <span className="font-mono text-xs text-blue-400">{lab.protocol}</span>
            <h2 className="text-lg font-bold text-white">{lab.name}</h2>
            <p className="my-2 text-sm">{lab.description}</p>
            <p className="my-2 text-xs text-amber-300">Real world: {lab.realWorld}</p>
            {progress[lab.id] && <p className="text-xs text-green-400">{isSolved(progress, lab.id) ? "✓ Solved" : progress[lab.id].flag ? "✓ Flag captured. Next: run firewall enable-dmz" : "✓ Defended. Next: capture the flag"}</p>}
            <Link href={`/labs/${lab.id}`} className="mt-3 inline-block rounded bg-blue-600 px-4 py-2 text-sm text-white">{isSolved(progress, lab.id) ? "Solved · Replay" : "Launch lab"}</Link>
          </motion.div>)}
        </div>
      </div>
    </main>
  );
}

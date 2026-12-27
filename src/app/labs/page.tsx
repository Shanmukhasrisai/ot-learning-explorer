"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { allLabs, sectors } from "@/data/challenges";
import { isSolved, loadProgress, score, type Progress } from "@/data/progress";

export default function LabsPage() {
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => setProgress(loadProgress()), []);
  const solved = (labs: typeof allLabs) => labs.filter((l) => isSolved(progress, l.id)).length;
  return (
    <main className="min-h-screen bg-[#0d1117] p-6 text-slate-300">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-white">OT/ICS Cyber Range</h1>
        <p>All systems are simulated. Solved {solved(allLabs)}/{allLabs.length} · Score {score(progress)}</p>
        <p className="my-4 rounded border border-slate-800 bg-[#161b22] p-3 text-sm">Lab 1 in each area is guided. Labs 2 to 10 are challenges on the same plant. A lab is solved when you submit its flag, then run firewall enable-dmz. Never test a live system without written permission.</p>
        {sectors.map((s, i) => <details key={s.title} open={i === 0} className="mb-3 rounded border border-slate-800 bg-[#161b22] p-3">
          <summary className="cursor-pointer text-lg font-bold text-white">{s.title} · {solved(s.labs)}/{s.labs.length}</summary>
          <p className="my-2 text-xs text-amber-300">Real world: {s.labs[0].realWorld}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {s.labs.map((lab, n) => <Link key={lab.id} href={`/labs/${lab.id}`} className="rounded border border-slate-700 bg-[#0d1117] p-3 hover:border-blue-500">
              <b className="text-white">{n + 1}. {lab.name}</b>
              <p className="text-sm">{lab.description}</p>
              {progress[lab.id] && <p className="text-xs text-green-400">{isSolved(progress, lab.id) ? "✓ Solved" : progress[lab.id].flag ? "Flag captured. Now defend." : "Defended. Now capture the flag."}</p>}
            </Link>)}
          </div>
        </details>)}
      </div>
    </main>
  );
}

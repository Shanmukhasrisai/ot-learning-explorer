"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Lock, ShieldCheck, ChevronRight } from "lucide-react";
import { labsData } from "@/data/labsData";
import { useEffect, useState } from "react";

export default function LabsPage() {
  const [solved, setSolved] = useState<string[]>([]);

  useEffect(() => {
    setSolved(JSON.parse(localStorage.getItem("ot-labs-solved") || "[]"));
  }, []);

  return (
    <main className="min-h-screen bg-[#0d1117] text-slate-300 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">CyberCity <span className="text-blue-500">OT Labs</span></h1>
          <p className="text-slate-400 max-w-2xl">Interactive simulation environments. Breach the system to find the flag, then secure it to earn the badge.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {labsData.map((lab) => {
            const isSolved = solved.includes(lab.id);
            return (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                key={lab.id} 
                className="p-6 bg-[#161b22] border border-slate-800 rounded-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-[#0d1117] rounded-lg border border-slate-700">
                      <Activity className={lab.status === 'ONLINE' ? 'text-green-500' : 'text-red-500'} size={24} />
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-1 rounded border ${
                      lab.status === 'ONLINE' ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'
                    }`}>
                      {lab.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{lab.name}</h3>
                  <p className="text-sm text-slate-400 mb-6">{lab.description}</p>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                    <span className="px-2 py-1 bg-slate-900 rounded">{lab.protocol}</span>
                  </div>
                  <Link 
                    href={`/labs/${lab.id}`} 
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                      isSolved ? 'bg-green-900/30 text-green-400 border border-green-700' : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    {isSolved ? <><ShieldCheck size={16} /> Secured</> : <><ChevronRight size={16} /> Launch Lab</>}
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

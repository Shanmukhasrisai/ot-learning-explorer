"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Terminal } from "lucide-react";

export default function Navbar() {
  const [solvedCount, setSolvedCount] = useState(0);

  useEffect(() => {
    const solved = JSON.parse(localStorage.getItem("ot-labs-solved") || "[]");
    setSolvedCount(solved.length);
  }, []);

  return (
    <nav className="flex items-center justify-between p-4 bg-[#0d1117] border-b border-slate-800 text-slate-300">
      <Link href="/" className="font-bold text-white flex items-center gap-2">
        <Terminal size={20} /> OT Atlas
      </Link>
      <div className="flex gap-6 items-center">
        <Link href="/architecture" className="hover:text-blue-400 transition">Architecture</Link>
        <Link href="/labs" className="relative group">
          <span className="group-hover:text-blue-400 transition">OT Labs</span>
          {solvedCount > 0 && (
            <span className="absolute -top-2 -right-4 bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono">
              {solvedCount}
            </span>
          )}
        </Link>
        <Link href="/quiz" className="hover:text-blue-400 transition">Quiz</Link>
      </div>
    </nav>
  );
}

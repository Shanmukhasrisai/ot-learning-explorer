"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, Cable, ChevronDown, Cpu, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Architecture", icon: Activity },
  { href: "/protocols", label: "Protocols", icon: Cable },
  { href: "/ladder", label: "Ladder lab", icon: Cpu },
  { href: "/quiz", label: "Knowledge check", icon: BookOpen },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="nav-wrap">
    <Link href="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark"><Activity size={19} /></span><span>OT<span className="brand-light">atlas</span><small>FIELD GUIDE</small></span></Link>
    <button className="mobile-toggle" aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${pathname === href ? "active" : ""}`}><Icon size={16} />{label}{pathname === href && <span className="nav-indicator" />}</Link>)}<a className="nav-cta" href="https://www.cisa.gov/topics/industrial-control-systems" target="_blank" rel="noreferrer">OT field notes <ChevronDown size={14} /></a></nav>
  </div></header>;
}

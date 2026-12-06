"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, Cable, Cpu, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Architecture", icon: Activity },
  { href: "/protocols", label: "Protocols", icon: Cable },
  { href: "/ladder", label: "Ladder Sim", icon: Cpu },
  { href: "/quiz", label: "OT Quiz", icon: BookOpen },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="nav-wrap">
    <Link href="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark"><Activity size={19} /></span><span>OT<span className="brand-light">atlas</span><small>FIELD GUIDE · PURDUE REFERENCE</small></span></Link>
    <button className="mobile-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${pathname === href ? "active" : ""}`} aria-current={pathname === href ? "page" : undefined}><Icon size={16} />{label}{pathname === href && <span className="nav-indicator" />}</Link>)}</nav>
  </div></header>;
}

"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import PlantView from "./PlantView";
import type { LabSector, Values } from "@/data/labsData";

type Props = { lab: LabSector; v: Values; fault: boolean; dmz: boolean; level: number };
type XYZ = [number, number, number];
const CYAN = 0x22d3ee, RED = 0xef4444, GREEN = 0x22c55e, AMBER = 0xf59e0b, STEEL = 0x64748b;

function build(scene: THREE.Scene, plant: string) {
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.4, ...extra });
  const add = (g: THREE.BufferGeometry, color: number, pos: XYZ, extra?: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.Mesh(g, mat(color, extra)); m.position.set(...pos); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  };
  const box = (s: XYZ, pos: XYZ, color = STEEL) => add(new THREE.BoxGeometry(...s), color, pos);
  const cyl = (r: number, h: number, pos: XYZ, color = STEEL) => add(new THREE.CylinderGeometry(r, r, h, 28), color, pos);
  const label = (text: string, pos: XYZ) => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 48;
    const g = c.getContext("2d")!; g.font = "bold 24px monospace"; g.textAlign = "center"; g.fillStyle = "#e2e8f0"; g.fillText(text, 128, 32);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.position.set(...pos); s.scale.set(3.2, 0.6, 1); scene.add(s);
  };
  // A pipe or cable with particles that travel along it while it is live.
  const flow = (points: XYZ[], color = CYAN) => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i - 1]), new THREE.Vector3(...points[i])));
    add(new THREE.TubeGeometry(path, 64, 0.14, 10), STEEL, [0, 0, 0], { transparent: true, opacity: 0.45 });
    const dots = Array.from({ length: 14 }, () => add(new THREE.SphereGeometry(0.12, 10, 10), color, [0, 0, 0], { emissive: color }));
    return (on: boolean, t: number, tint = color) => dots.forEach((d, i) => {
      d.visible = on; d.position.copy(path.getPointAt((t * 0.18 + i / dots.length) % 1));
      (d.material as THREE.MeshStandardMaterial).color.setHex(tint); (d.material as THREE.MeshStandardMaterial).emissive.setHex(tint);
    });
  };
  const rotor = (pos: XYZ) => {
    const g = new THREE.Group(); g.position.set(...pos);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.08), mat(0xcbd5e1)); b.rotation.z = (i * Math.PI) / 4; g.add(b); }
    scene.add(g); return (speed: number, dt: number) => { g.rotation.z -= speed * dt * 5; };
  };
  const tint = (m: THREE.Mesh, color: number, glow = 0.5) => { const s = m.material as THREE.MeshStandardMaterial; s.color.setHex(color); s.emissive.setHex(color); s.emissiveIntensity = glow; };
  const lamp = (pos: XYZ) => add(new THREE.SphereGeometry(0.22, 16, 16), STEEL, pos);
  type Update = (v: Values, t: number, dt: number, level: number) => void;
  let update: Update;
  let points: Record<string, XYZ> = {};

  if (plant === "water-plant") {
    const intake = flow([[-7, 1, 0], [-1.8, 1, 0]]), drain = flow([[1.8, 0.6, 0], [7, 0.6, 0]]), dose = flow([[0, 6, -1], [0, 4.2, -1]], GREEN);
    add(new THREE.CylinderGeometry(1.8, 1.8, 4, 40, 1, true), 0x93c5fd, [0, 2.1, 0], { transparent: true, opacity: 0.22, side: THREE.DoubleSide });
    const water = cyl(1.7, 4, [0, 2.1, 0], 0x0891b2);
    const p1 = rotor([-4, 1, 0.4]), p2 = rotor([4, 0.6, 0.4]); box([1, 1, 1], [0, 6.4, -1], GREEN);
    label("INTAKE PUMP", [-4, 2.3, 0]); label("DRAIN PUMP", [4, 1.9, 0]); label("CHLORINE", [0, 7.4, -1]);
    points = { "40001": [-4, 1, 0], "40002": [4, 0.6, 0], "40003": [0, 6.4, -1], "40004": [0, 4.6, 0], "40005": [0, 6.4, -1] };
    let h = 0.6;
    update = (v, t, dt, level) => {
      h += (level / 100 - h) * Math.min(1, dt * 2); water.scale.y = h; water.position.y = 0.1 + 2 * h; tint(water, level >= 95 ? RED : 0x0891b2, 0.25);
      const i = v["40001"] === "OPEN", d = v["40002"] === "OPEN", c = v["40005"] !== "OFF" && Number(v["40003"]) > 0;
      intake(i, t); drain(d, t); dose(c, t, Number(v["40003"]) > 4 ? RED : GREEN); p1(i ? 1 : 0, dt); p2(d ? 1 : 0, dt);
    };
  } else if (plant === "power-substation") {
    const feeds = [-2, 2].map((z) => ({ inn: flow([[-7, 3, z], [-2, 3, z]], AMBER), out: flow([[0, 3, z], [2.5, 3, z], [2.5, 3, 0]], AMBER), arm: box([2, 0.2, 0.2], [-1, 3, z], GREEN) }));
    const load = flow([[2.5, 3, 0], [7, 3, 0]], AMBER);
    [-7, -2, 0, 7].forEach((x) => cyl(0.12, 3, [x, 1.5, 0]));
    box([2, 2.2, 2], [4.5, 1.1, 0], 0x475569); [-0.6, 0, 0.6].forEach((o) => cyl(0.16, 1, [4.5 + o, 2.6, 0], 0x92400e));
    const lamps = [-1, 0, 1].map((i) => lamp([7, 1, i * 1.6]));
    label("BKR_01", [-1, 4, -2]); label("BKR_02", [-1, 4, 2]); label("TRANSFORMER", [4.5, 4, 0]);
    points = { BKR_01: [-1, 3, -2], BKR_02: [-1, 3, 2], VOLT_SP: [4.5, 1.5, 0], RELAY_01: [4.5, 1, 2], MODE: [7, 1, 0] };
    update = (v, t) => {
      const on = [v.BKR_01 === "CLOSED", v.BKR_02 === "CLOSED"], fed = on[0] || on[1];
      feeds.forEach((f, i) => { f.inn(true, t); f.out(on[i], t); f.arm.rotation.z += ((on[i] ? 0 : 0.8) - f.arm.rotation.z) * 0.15; tint(f.arm, on[i] ? GREEN : RED); });
      load(fed, t); lamps.forEach((l) => tint(l, fed ? GREEN : RED, fed ? 0.8 : Math.sin(t * 8) > 0 ? 1 : 0.1));
    };
  } else if (plant === "smart-factory") {
    box([11, 0.4, 2], [0, 1, 0], 0x1f2937); [-5, 0, 5].forEach((x) => box([0.3, 0.9, 1.8], [x, 0.4, 0]));
    const items = Array.from({ length: 6 }, () => box([0.9, 0.8, 0.9], [0, 1.6, 0], 0xb45309));
    const motor = cyl(0.8, 1.6, [6.5, 1, 0], 0x2563eb); motor.rotation.x = Math.PI / 2; const fan = rotor([6.5, 1, 1]);
    const gates = [-2.5, 2.5].flatMap((x) => [-1.3, 1.3].map((z) => box([0.2, 2.4, 0.2], [x, 2, z], GREEN)));
    const beacon = lamp([-6.5, 2.5, 0]); cyl(0.1, 2.3, [-6.5, 1.15, 0]);
    label("VFD MOTOR", [6.5, 3, 0]); label("SENSOR GATE", [-2.5, 3.8, 0]); label("E-STOP", [-6.5, 3.4, 0]);
    points = { FREQ_01: [6.5, 1, 0], ESTOP: [-6.5, 2.5, 0], INTERLOCK: [-2.5, 2, 0], CONV_DIR: [0, 1, 0] };
    let x = 0;
    update = (v, t, dt) => {
      const hz = v.ESTOP === "ENGAGED" ? 0 : Number(v.FREQ_01), dir = v.CONV_DIR === "REVERSE" ? -1 : 1;
      x += (hz / 30) * dir * dt; items.forEach((m, i) => { m.position.x = ((((x + i * 1.8) % 10.8) + 10.8) % 10.8) - 5.4; });
      fan(hz / 45, dt); tint(motor, hz > 60 ? RED : 0x2563eb, hz > 60 ? 0.4 + Math.sin(t * 10) * 0.3 : 0.1);
      gates.forEach((g) => tint(g, v.INTERLOCK === "BYPASSED" ? RED : GREEN)); tint(beacon, v.ESTOP === "ENGAGED" ? RED : STEEL, Math.sin(t * 10) > 0 ? 1 : 0.1);
    };
  } else if (plant === "pipeline-station") {
    const inlet = flow([[-7, 1, 0], [-3, 1, 0]]), line = flow([[-3, 1, 0], [2, 1, 0], [7, 1, 0]]), vent = flow([[2, 1, 0], [2, 4.5, 0]], AMBER);
    const comp = box([2, 1.8, 1.8], [-3, 1, 0], 0x0f766e); const fan = rotor([-3, 1, 1.05]);
    const valve = cyl(0.45, 0.5, [4.8, 1, 0], GREEN); valve.rotation.z = Math.PI / 2;
    const relief = cyl(0.4, 0.6, [2, 3, 0], AMBER);
    const puffs = Array.from({ length: 18 }, () => add(new THREE.SphereGeometry(0.25, 8, 8), 0xe2e8f0, [2, 4.5, 0], { transparent: true, opacity: 0.45 }));
    label("COMPRESSOR", [-3, 3, 0]); label("RELIEF VALVE", [2, 6, 0]); label("BLOCK VALVE", [4.8, 2.3, 0]);
    points = { COMP_01: [-3, 1, 0], PRESS_SP: [0, 1, 0], RELIEF_01: [2, 3, 0], VALVE_01: [4.8, 1, 0], ESD: [-5.5, 1, 0] };
    update = (v, t, dt) => {
      const run = v.COMP_01 === "RUNNING", open = v.VALVE_01 !== "CLOSED", psi = Number(v.PRESS_SP), high = run && psi > 1000, venting = high && v.RELIEF_01 === "AUTO";
      inlet(run, t); line(run && open, t, high ? RED : CYAN); vent(venting, t); fan(run ? psi / 850 : 0, dt); comp.position.y = 1 + (high ? Math.sin(t * 40) * 0.05 : 0);
      tint(valve, open ? GREEN : RED); tint(relief, v.RELIEF_01 === "BLOCKED" ? RED : AMBER);
      puffs.forEach((p, i) => { const k = (t * 0.7 + i / 18) % 1; p.visible = venting; p.position.set(2 + Math.sin(i * 7) * k * 1.5, 4.5 + k * 2.5, Math.cos(i * 5) * k * 1.5); p.scale.setScalar(0.5 + k * 1.5); });
    };
  } else {
    const feed = flow([[-6, 2, 0], [-1, 2, 0]]), act = flow([[1, 2, 0], [5, 2, 0]]);
    box([1.6, 2.2, 1], [-6, 1.6, 0], 0x475569); const core = add(new THREE.IcosahedronGeometry(1.1, 0), CYAN, [0, 2, 0], { wireframe: true });
    const boiler = cyl(1.3, 3.4, [6, 1.7, 0]); const eye = lamp([0, 4.6, 0]);
    label("NOTE FEED", [-6, 3.6, 0]); label("AI COPILOT", [0, 3.7, 0]); label("BOILER", [6, 4.2, 0]); label("DETECTOR", [0, 5.3, 0]);
    points = { MAINT_NOTE: [-6, 2, 0], AI_MODE: [0, 2, 0], ANOMALY_LIMIT: [0, 4.6, 0], APPROVAL: [2.5, 2, 0], LOGGING: [-2.5, 2, 0] };
    update = (v, t, dt) => {
      const auto = v.AI_MODE === "AUTONOMOUS", bad = v.MAINT_NOTE === "INJECTED", hot = auto && bad;
      feed(true, t, bad ? RED : CYAN); act(auto, t, hot ? RED : CYAN); core.rotation.y += dt * (auto ? 2.5 : 0.5); core.rotation.x += dt * 0.3; tint(core, hot ? RED : CYAN, 0.8);
      tint(boiler, hot ? RED : STEEL, hot ? 0.4 + Math.sin(t * 6) * 0.3 : 0); tint(eye, Number(v.ANOMALY_LIMIT) >= 100 ? RED : GREEN, 0.9);
    };
  }
  const rack = box([1.6, 1.2, 0.6], [-6, 0.6, 4], 0x334155); const run = lamp([-6.4, 0.9, 4.4]), flt = lamp([-5.6, 0.9, 4.4]); label("PLC", [-6, 1.9, 4]);
  const wall = add(new THREE.BoxGeometry(14, 1.6, 0.1), GREEN, [0, 0.8, 5.2], { transparent: true, opacity: 0.3 });
  const rings = Object.fromEntries(Object.entries(points).map(([reg, p]) => { const r = add(new THREE.TorusGeometry(1, 0.06, 8, 40), AMBER, p, { emissive: AMBER }); r.rotation.x = Math.PI / 2; return [reg, r]; }));
  return (p: Props, t: number, dt: number) => {
    update(p.v, t, dt, p.level); rack.visible = true; tint(run, p.fault ? STEEL : GREEN, 0.8); tint(flt, p.fault && Math.sin(t * 8) > 0 ? RED : STEEL, 0.8); wall.visible = p.dmz;
    for (const [reg, ring] of Object.entries(rings)) { const r = p.lab.registers[reg]; ring.visible = !!r && p.v[reg] !== r.initial; if (ring.visible) ring.scale.setScalar(1 + Math.sin(t * 5) * 0.15); }
  };
}

export default function Plant3D(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(props); live.current = props;
  const [flat, setFlat] = useState(false);
  const plant = props.lab.id.replace(/-\d+$/, "");
  useEffect(() => {
    const el = host.current;
    if (flat || !el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { setFlat(true); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1220);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200); camera.position.set(8, 9, 15);
    const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 2, 0); controls.enableZoom = false; controls.enableDamping = true;
    const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(6, 12, 8); sun.castShadow = true; scene.add(sun, new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.4));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x111827 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor, new THREE.GridHelper(40, 40, 0x1e3a5f, 0x172033));
    const frame = build(scene, plant);
    const size = () => { const w = el.clientWidth; renderer.setSize(w, w * 0.7); camera.aspect = 1 / 0.7; camera.fov = w < 500 ? 55 : 45; camera.updateProjectionMatrix(); };
    const watch = new ResizeObserver(size); watch.observe(el); size();
    const clock = new THREE.Clock(); const still = matchMedia("(prefers-reduced-motion: reduce)").matches; let t = 0;
    renderer.setAnimationLoop(() => { const dt = Math.min(clock.getDelta(), 0.1); if (!still) t += dt; frame(live.current, t, still ? 0 : dt); controls.update(); renderer.render(scene, camera); });
    return () => {
      renderer.setAnimationLoop(null); watch.disconnect(); controls.dispose();
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const list = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; list.forEach((x) => { (x as THREE.SpriteMaterial).map?.dispose(); x.dispose(); }); });
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [flat, plant]);
  return <div className="relative">
    <button type="button" onClick={() => setFlat(!flat)} className="absolute right-2 top-2 z-10 rounded border border-slate-700 bg-black/70 px-2 py-1 text-xs">{flat ? "3D view" : "2D view"}</button>
    {flat ? <PlantView plant={plant} v={props.v} fault={props.fault} dmz={props.dmz} level={props.level} /> : <>
      <div ref={host} role="img" aria-label={`Live 3D ${props.lab.name} process view`} className="overflow-hidden rounded border border-slate-800" />
      <span className={`pointer-events-none absolute left-2 top-2 rounded px-2 py-1 font-mono text-xs ${props.fault ? "animate-pulse bg-red-900 text-red-100" : "bg-black/70 text-green-400"}`}>● LIVE {props.fault ? "ALARM" : "NORMAL"}</span>
      <p className="mt-1 text-xs text-slate-500">Drag to rotate. Amber rings mark equipment changed from its starting state.</p>
    </>}
  </div>;
}

import { randomBytes } from "node:crypto";
import type { LabSector, Values } from "../data/labsData";
import { getStore } from "./store";

export const TTL_MS = 2 * 60 * 60 * 1000;
export type Result = { status: number; body: Record<string, unknown> };
const ok = (body: Result["body"]): Result => ({ status: 200, body });
const fail = (status: number, error: string): Result => ({ status, body: { error } });
const defaults = (lab: LabSector) => Object.fromEntries(Object.entries(lab.registers).map(([k, r]) => [`r:${k}`, r.initial]));
const values = (lab: LabSector, s: Record<string, string>): Values => Object.fromEntries(Object.keys(lab.registers).map((k) => [k, s[`r:${k}`]]));

export async function start(lab: LabSector): Promise<Result> {
  const session = randomBytes(24).toString("hex");
  const expiresAt = Date.now() + TTL_MS;
  await getStore().set(`lab:${session}`, { lab: lab.id, expiresAt: String(expiresAt), flag: `OT{${randomBytes(12).toString("hex")}}`, ...defaults(lab) }, expiresAt);
  return ok({ session, expiresAt, values: values(lab, defaults(lab)) });
}

export async function act(lab: LabSector, body: Record<string, unknown>): Promise<Result> {
  const { action, session, reg, value, flag } = body;
  if (typeof session !== "string" || !/^[0-9a-f]{48}$/.test(session)) return fail(401, "Session expired or invalid. Type reset.");
  const store = getStore();
  const key = `lab:${session}`;
  const state = await store.get(key);
  const expiresAt = Number(state.expiresAt);
  if (state.lab !== lab.id || !(expiresAt > Date.now())) return fail(401, "Session expired or invalid. Type reset.");

  if (action === "write") {
    if (typeof reg !== "string" || typeof value !== "string" || !Object.hasOwn(lab.registers, reg)) return fail(400, "Unknown register.");
    const r = lab.registers[reg];
    const next = r.options ? value.toUpperCase() : value;
    const valid = r.options ? r.options.includes(next) : /^\d+(\.\d+)?$/.test(next) && Number(next) >= r.min! && Number(next) <= r.max!;
    if (!valid) return fail(400, `Expected ${r.options?.join(" | ") ?? `${r.min} to ${r.max}`}.`);
    if (state.dmz) return fail(403, "BLOCKED by DMZ firewall: unauthorized write denied and logged.");
    const after = values(lab, { ...state, [`r:${reg}`]: next });
    const wanted = { [lab.goal.reg]: lab.goal.value, ...lab.goal.requires };
    const hit = Object.entries(wanted).every(([k, v]) => (lab.registers[k].options ? after[k] === v : Number(after[k]) === Number(v)));
    await store.set(key, { [`r:${reg}`]: next, ...(hit ? { solved: "1" } : {}) }, expiresAt);
    return ok({ values: values(lab, { ...state, [`r:${reg}`]: next }), value: next, ...(hit || state.solved ? { flag: state.flag } : {}) });
  }
  if (action === "firewall") {
    await store.set(key, { dmz: "1", ...defaults(lab) }, expiresAt);
    return ok({ values: values(lab, defaults(lab)), awarded: await store.setOnce(key, "defended") });
  }
  if (action === "submit") {
    const correct = state.solved === "1" && typeof flag === "string" && flag.trim().toLowerCase() === state.flag.toLowerCase();
    return ok({ correct, awarded: correct && (await store.setOnce(key, "scored")) });
  }
  return fail(400, "Unknown action.");
}

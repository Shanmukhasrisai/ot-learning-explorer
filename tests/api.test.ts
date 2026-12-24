import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../src/app/api/labs/[id]/route";
import { redisStore } from "../src/server/store";

const call = async (id: string, body: object) => {
  const res = await POST(new Request("http://test", { method: "POST", body: JSON.stringify(body) }), { params: { id } });
  return { status: res.status, ...(await res.json()) };
};
const lab = "water-plant";
const begin = async () => (await call(lab, { action: "start" })).session as string;
const solve = (session: string) => call(lab, { action: "write", session, reg: "40004", value: "120" });

test("forged completion data earns nothing", async () => {
  const session = await begin();
  const forged = await call(lab, { action: "solve", session, writes: [["40004", "120"]] });
  assert.equal(forged.status, 400);
  assert.equal(forged.flag, undefined);
  const submit = await call(lab, { action: "submit", session, flag: "OT{x}", solved: "1", writes: [["40004", "120"]] });
  assert.equal(submit.correct, false);
  for (const [reg, value] of [["__proto__", "1"], ["40004", "999"], ["40004", "0x78"]])
    assert.equal((await call(lab, { action: "write", session, reg, value })).status, 400);
});
test("invalid sessions are rejected", async () => {
  const session = await begin();
  for (const bad of ["", "f".repeat(48)]) assert.equal((await solve(bad)).status, 401);
  assert.equal((await call("power-substation", { action: "firewall", session })).status, 401);
});
test("sessions expire after two hours", async (t) => {
  const session = await begin();
  const later = Date.now() + 2 * 60 * 60 * 1000 + 1;
  t.mock.method(Date, "now", () => later);
  assert.equal((await solve(session)).status, 401);
});
test("success scores once; flags are unique and not transferable", async () => {
  const a = await begin(), b = await begin();
  const fa = (await solve(a)).flag, fb = (await solve(b)).flag;
  assert.notEqual(fa, fb);
  assert.equal((await call(lab, { action: "submit", session: a, flag: "OT{wrong}" })).correct, false);
  assert.equal((await call(lab, { action: "submit", session: a, flag: fb })).correct, false);
  const results = await Promise.all([1, 2].map(() => call(lab, { action: "submit", session: a, flag: fa })));
  assert.deepEqual(results.map((r) => r.awarded).sort(), [false, true]);
});
test("the firewall is enforced by the server", async () => {
  const session = await begin();
  assert.equal((await call(lab, { action: "firewall", session })).awarded, true);
  assert.equal((await solve(session)).status, 403);
  assert.equal((await call(lab, { action: "firewall", session })).awarded, false);
});
test("serverless without a shared store fails closed", async (t) => {
  process.env.VERCEL = "1";
  t.after(() => delete process.env.VERCEL);
  t.mock.method(console, "error", () => {});
  assert.equal((await call(lab, { action: "start" })).status, 503);
});
test("redis adapter parses pipeline replies", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json([{ result: ["lab", "x"] }]));
  assert.deepEqual(await redisStore("https://r", "t").get("k"), { lab: "x" });
});
